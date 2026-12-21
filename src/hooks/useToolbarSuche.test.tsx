import {act, render, renderHook, screen, waitFor} from "@testing-library/react";
import {Provider, useAtomValue} from "jotai";
import {ReactNode} from "react";
import {toolbarSuchePlatzhalterAtom} from "../context/atoms";
import {setsFiltern, useSuchListe, useToolbarSuche} from "./useToolbarSuche";
import {EBoxSet} from "./types";

const set = (nid: number, title: string) => ({nid, title} as EBoxSet);

test("Suche im Browser: alle Wörter, ohne Groß/klein", () => {
	const sets = [set(1, "nova kestrel - deep session"), set(2, "marlo venn - kellerfunk")];
	expect(setsFiltern(sets, "")).toHaveLength(2);
	expect(setsFiltern(sets, "Deep NOVA").map(s => s.nid)).toEqual([1]);
	expect(setsFiltern(sets, "deep venn")).toEqual([]);
});

const Platzhalter = () => <span data-testid="platzhalter">{String(useAtomValue(toolbarSuchePlatzhalterAtom))}</span>;
const Seite = () => {
	useToolbarSuche("In Sets suchen…");
	return null;
};

test("Suchfeld nur, solange eine Seite es anmeldet", () => {
	const {rerender} = render(<Provider><Platzhalter/><Seite/></Provider>);
	expect(screen.getByTestId("platzhalter")).toHaveTextContent("In Sets suchen…");
	rerender(<Provider><Platzhalter/></Provider>);
	expect(screen.getByTestId("platzhalter")).toHaveTextContent("null");
});

test("neue Suche beginnt wieder bei Seite 0", async () => {
	const laden = vi.fn((s: string, page: number) => Promise.resolve([set(page * 10 + s.length, s)]));
	const wrapper = ({children}: {children: ReactNode}) => <Provider>{children}</Provider>;
	const {result, rerender} = renderHook(({s}) => useSuchListe(laden, s, 7), {initialProps: {s: ""}, wrapper});
	await waitFor(() => expect(result.current.sets.map(x => x.nid)).toEqual([0]));
	act(() => result.current.weiter());
	await waitFor(() => expect(result.current.sets.map(x => x.nid)).toEqual([0, 10]));
	rerender({s: "abc"});
	await waitFor(() => expect(result.current.sets.map(x => x.nid)).toEqual([3]));
	expect(laden).toHaveBeenLastCalledWith("abc", 0);
	expect(laden).toHaveBeenCalledTimes(3);
});
