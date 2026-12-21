import {Alert, Grid, Stack} from "@mui/material";
import {ReactNode} from "react";
import {SetCardContainer} from "./SetCardContainer";
import {Waypoint} from "react-waypoint";
import {EBoxFilter, EBoxSet} from "../../hooks/types";

interface Props {
	sets: EBoxSet[];
	filter?: EBoxFilter;
	/** Überschrift statt „Sets im Filter …“ */
	title?: string;
	/** Zusatzzeile je Karte, z. B. wer das Set gut bewertet hat */
	hinweis?: (set: EBoxSet) => string | undefined;
	/** z. B. „Bearbeiten“ neben der Überschrift */
	kopfAktion?: ReactNode;
	onNextPage():void;
	/** Suchtext der Toolbar: steht in der Überschrift, und bei leerem Ergebnis „Keine Sets mit … gefunden.“ */
	suche?: string;
	/** erste Seite da; vorher keine Leer-Meldung */
	geladen?: boolean;
}

/** React-keys je Set: nid, ein doppeltes Set (z. B. über zwei Seiten) bekommt zusätzlich seine Position. */
export const kartenSchluessel = (sets: EBoxSet[]): string[] => {
	const gesehen = new Set<number>();
	return sets.map((set, i) => {
		const erstes = !gesehen.has(set.nid);
		gesehen.add(set.nid);
		return erstes ? String(set.nid) : `${set.nid}-${i}`;
	});
};

export const SetCardList = ({sets, filter, title, hinweis, kopfAktion, onNextPage, suche, geladen = true}:Props) => {
	const schluessel = kartenSchluessel(sets ?? []);
	const gesucht = suche?.trim();
	return <>
		<Stack direction="row" spacing={2} sx={{alignItems: "center"}}>
			<h3>{title ?? <>Sets im Filter {filter && filter.filtername}</>}{gesucht && <> mit „{gesucht}“</>}</h3>
			{kopfAktion}
		</Stack>
		{gesucht && geladen && (sets ?? []).length === 0 &&
				<Alert severity="info" sx={{mb: 2}}>Keine Sets mit „{gesucht}“ gefunden.</Alert>}
		<Grid container spacing={3} sx={{justifyContent: "space-evenly", alignItems: "stretch"}}>
			{sets && sets.map((set, i) =>
					// MUI-Grid setzt min-width: 0; ohne "auto" schrumpfen die Karten unter ihre feste Breite, statt umzubrechen.
					// key je Set (nicht Position): die Karte merkt sich ihr Set; nach Filtern/Suchen sonst das falsche
					<Grid key={schluessel[i]} size="grow" sx={{minWidth: "auto"}}>
						<SetCardContainer nummer={i + 1} cardData={set} hinweis={hinweis?.(set)}/>
						{i === sets.length - 10 && (
								<Waypoint onEnter={onNextPage}/>)
						}
					</Grid>)
			}
		</Grid>
	</>
}