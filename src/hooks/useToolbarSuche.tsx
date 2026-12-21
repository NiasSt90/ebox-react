import {useEffect, useRef, useState} from "react";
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
 * Seitenweise geladene Set-Liste mit Suche: neue Suche oder neuer Schlüssel (z. B. djid) leert die Liste sofort und
 * beginnt bei Seite 0. Jede Antwort landet an ihrem Platz; Antworten einer früheren Suche werden verworfen. Die nächste
 * Seite wird erst angefordert, wenn alle bisherigen da sind (der Waypoint am Listenende meldet sich sonst sofort, solange
 * die alte Liste noch steht).
 *
 * @param laden lädt eine Seite; liefert sie [] oder nichts, ist die Liste zu Ende
 */
export function useSuchListe(laden: (s: string, page: number) => Promise<EBoxSet[] | undefined>, s: string, schluessel?: unknown) {
	const [abfrage, setAbfrage] = useState({s, schluessel, seiten: 1});
	const [seiten, setSeiten] = useState<(EBoxSet[] | undefined)[]>([]);
	const aktuell = useRef(abfrage);
	const geladen = useRef(0);

	if (abfrage.s !== s || abfrage.schluessel !== schluessel) {
		// neue Suche: im selben Render umstellen, damit nichts von der alten Liste stehen bleibt
		const neu = {s, schluessel, seiten: 1};
		aktuell.current = neu;
		geladen.current = 0;
		setAbfrage(neu);
		setSeiten([]);
	}

	useEffect(() => {
		const meine = abfrage;
		const seite = abfrage.seiten - 1;
		laden(meine.s, seite).then(neu => {
			if (aktuell.current.s !== meine.s || aktuell.current.schluessel !== meine.schluessel) {
				return;
			}
			geladen.current = Math.max(geladen.current, seite + 1);
			setSeiten(alt => {
				const kopie = [...alt];
				kopie[seite] = neu ?? [];
				return kopie;
			});
		});
		// laden ist je Render neu; die Abfrage bestimmt, wann geladen wird
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [abfrage]);

	const sets = seiten.flatMap(seite => seite ?? []);
	const weiter = () => {
		const vollstaendig = seiten.length === abfrage.seiten && seiten.every(seite => seite !== undefined);
		if (vollstaendig && (seiten[seiten.length - 1]?.length ?? 0) > 0) {
			setAbfrage(a => {
				const naechste = {...a, seiten: a.seiten + 1};
				aktuell.current = naechste;
				return naechste;
			});
		}
	};
	return {sets, weiter};
}

/** Suche im Browser über eine schon vollständig geladene Liste (Titel enthält alle Wörter, ohne Groß/klein). */
export const setsFiltern = (sets: EBoxSet[], suche: string): EBoxSet[] => {
	const woerter = suche.toLowerCase().split(/\s+/).filter(Boolean);
	return woerter.length === 0 ? sets : sets.filter(s => woerter.every(w => (s.title ?? "").toLowerCase().includes(w)));
};
