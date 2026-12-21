import {useEffect} from "react";
import {useSuchListe, useToolbarSuche} from "../../hooks/useToolbarSuche";
import {useAtom} from "jotai";
import {pageTitleAtom} from "../../context/atoms";
import {useJunkiesService} from "../../hooks/useJunkiesService";
import {SetCardList} from "../filter/SetCardList";
import {EBoxSet} from "../../hooks/types";

/** Basisfilter 12: Sets nach erstem guten Vote, neueste zuerst. */
export const VOTINGS_ZULETZT_GUT = 12;

export const zuletztGutHinweis = (set: EBoxSet): string | undefined => {
	const vote = set.votes?.firstGood;
	return vote && `gut bewertet von ${vote.name} am ${vote.timestamp.toLocaleDateString()}`;
}

export const LastGoodVotedContainer = () => {
	const junkies = useJunkiesService();
	const [, setPageTitle] = useAtom(pageTitleAtom);
	const suche = useToolbarSuche("In zuletzt gut bewerteten suchen…");
	const {sets, weiter, geladen} = useSuchListe((s, page) => junkies.setlist({votings: VOTINGS_ZULETZT_GUT, page, s}), suche);

	useEffect(() => setPageTitle("Zuletzt gut bewertet"), [setPageTitle]);

	return <SetCardList sets={sets} title="Zuletzt gut bewertet" hinweis={zuletztGutHinweis} onNextPage={weiter}
							  suche={suche} geladen={geladen}/>;
}
