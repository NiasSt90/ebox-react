import {useEffect, useState} from "react";
import {useAtom, useSetAtom} from "jotai";
import {toolbarSearchInputAtom, toolbarSuchePlatzhalterAtom} from "../context/atoms";
import {EBoxSet} from "./types";

/**
 * Meldet die Seite bei der Toolbar-Suche an: Das Suchfeld erscheint mit diesem Platzhalter und ist leer; beim Verlassen
 * der Seite verschwindet es wieder. Seiten ohne diesen Hook haben keine Suche.
 *
 * @return der (entprellte) Suchtext
 */
export function useToolbarSuche(platzhalter: string): string {
	const setPlatzhalter = useSetAtom(toolbarSuchePlatzhalterAtom);
	const [suche, setSuche] = useAtom(toolbarSearchInputAtom);
	useEffect(() => {
		setPlatzhalter(platzhalter);
		setSuche("");
		return () => {
			setPlatzhalter(null);
			setSuche("");
		};
	}, [platzhalter, setPlatzhalter, setSuche]);
	return suche;
}

/**
 * Seitenweise geladene Set-Liste mit Suche: neue Suche oder neuer Schlüssel (z. B. djid) beginnt wieder bei Seite 0.
 *
 * @param laden lädt eine Seite; liefert sie [] oder nichts, ist die Liste zu Ende
 */
export function useSuchListe(laden: (s: string, page: number) => Promise<EBoxSet[] | undefined>, s: string, schluessel?: unknown) {
	const [abfrage, setAbfrage] = useState({s, page: 0, schluessel});
	const [sets, setSets] = useState<EBoxSet[]>([]);
	useEffect(() => {
		setAbfrage(a => a.s === s && a.schluessel === schluessel ? a : {s, page: 0, schluessel});
	}, [s, schluessel]);
	useEffect(() => {
		let aktuell = true;
		laden(abfrage.s, abfrage.page).then(neu => {
			if (aktuell) {
				setSets(alt => abfrage.page === 0 ? (neu ?? []) : [...alt, ...(neu ?? [])]);
			}
		});
		return () => {
			aktuell = false;
		};
		// laden ist je Render neu; die Abfrage bestimmt, wann geladen wird
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [abfrage]);
	return {sets, weiter: () => setAbfrage(a => ({...a, page: a.page + 1}))};
}

/** Suche im Browser über eine schon vollständig geladene Liste (Titel enthält alle Wörter, ohne Groß/klein). */
export const setsFiltern = (sets: EBoxSet[], suche: string): EBoxSet[] => {
	const woerter = suche.toLowerCase().split(/\s+/).filter(Boolean);
	return woerter.length === 0 ? sets : sets.filter(s => woerter.every(w => (s.title ?? "").toLowerCase().includes(w)));
};
