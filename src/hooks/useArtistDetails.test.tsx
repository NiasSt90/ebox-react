import {act, renderHook, waitFor} from "@testing-library/react";
import {Provider} from "jotai";
import {ReactNode} from "react";
import {useArtistDetails} from "./useArtistDetails";

const offen = vi.hoisted(() => new Map<number, (info: unknown) => void>());
// userAtom fragt sonst asynchron connect ab (Suspense)
vi.mock("../context/atoms", async () => ({userAtom: (await import("jotai")).atom({uid: "3"})}));
vi.mock("../api/JunkiesApi", () => ({
	junkiesApi: () => ({artistinfo: (nid: number) => new Promise(r => offen.set(nid, r))}),
}));

const info = (nid: number, name: string) => ({nid, id: nid + 1000, name, taxonomy: {}, similar_artists: []});

test("Artists in der Reihenfolge des Sets, auch wenn die Antworten andersherum kommen", async () => {
	sessionStorage.clear();
	const artists = [7, 3];
	const wrapper = ({children}: {children: ReactNode}) => <Provider>{children}</Provider>;
	const {result} = renderHook(() => useArtistDetails({artists}), {wrapper});
	await waitFor(() => expect(offen.size).toBe(2));
	act(() => offen.get(3)!(info(3, "gast")));
	await waitFor(() => expect(result.current.map(a => a.name)).toEqual(["gast"]));
	act(() => offen.get(7)!(info(7, "haupt-dj")));
	await waitFor(() => expect(result.current.map(a => a.name)).toEqual(["haupt-dj", "gast"]));
});
