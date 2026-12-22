import {renderHook, waitFor} from "@testing-library/react";
import {useAtomValue} from "jotai";
import {notifyMessageAtom} from "../context/atoms";
import {useJunkiesService} from "./useJunkiesService";

// nicht angemeldet: userAtom ohne Token
vi.mock("../context/atoms", async () => {
	const {atom} = await import("jotai");
	return {userAtom: atom({}), loadingAtom: atom(false), notifyMessageAtom: atom(null)};
});

afterEach(() => vi.restoreAllMocks());

const mitMeldung = () => {
	const service = useJunkiesService();
	const meldung = useAtomValue(notifyMessageAtom);
	return {service, meldung};
};

test("ohne Anmeldung: 403 von getfilters ohne Fehlermeldung", async () => {
	const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", {status: 403}));
	const {result} = renderHook(mitMeldung);
	await result.current.service.filterlist(0);
	expect(fetch).toHaveBeenCalled();
	expect(result.current.meldung).toBeNull();
});

test("ohne Anmeldung: andere Fehler weiter mit Meldung, leerer Text als HTTP-Status", async () => {
	vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", {status: 500}));
	const {result} = renderHook(mitMeldung);
	await result.current.service.filterlist(0);
	await waitFor(() => expect(result.current.meldung).toMatchObject({message: "HTTP 500", severity: "error"}));
});
