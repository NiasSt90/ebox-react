import {htmlZuText} from "../common/text";

/** Zeile eines Changelog-Abschnitts (Format von ebox-android, res/raw/changelog.txt). */
export interface ChangelogZeile {
	art: "titel" | "untertitel" | "text" | "hinweis" | "punkt" | "nummer";
	text: string;
}

export interface ChangelogAbschnitt {
	version: string;
	zeilen: ChangelogZeile[];
}

const ENDE = "END_OF_CHANGE_LOG";

/**
 * Parst den Changelog der App wie {@code ChangeLogParser} in ebox-android: {@code $} Versions-Abschnitt, {@code %} Titel,
 * {@code _} Untertitel/Datum, {@code !} Freitext, {@code !!} Hinweis, {@code #} nummeriert, {@code *} Aufzählung.
 * HTML-Rahmen vor dem ersten und nach dem letzten Abschnitt wird ignoriert, Entities werden dekodiert.
 */
export const changelogParsen = (text: string): ChangelogAbschnitt[] => {
	const abschnitte: ChangelogAbschnitt[] = [];
	let aktuell: ChangelogAbschnitt | null = null;
	for (const roh of text.split(/\r?\n/)) {
		const zeile = roh.trim();
		if (zeile.startsWith("$")) {
			const version = zeile.substring(1).trim();
			if (version === ENDE) {
				break;
			}
			aktuell = {version, zeilen: []};
			abschnitte.push(aktuell);
			continue;
		}
		if (!aktuell || zeile === "" || zeile.startsWith("<")) {
			continue;
		}
		const [art, rest]: [ChangelogZeile["art"], string] =
			zeile.startsWith("!!") ? ["hinweis", zeile.substring(2)]
				: zeile.startsWith("!") ? ["text", zeile.substring(1)]
					: zeile.startsWith("%") ? ["titel", zeile.substring(1)]
						: zeile.startsWith("_") ? ["untertitel", zeile.substring(1)]
							: zeile.startsWith("#") ? ["nummer", zeile.substring(1)]
								: zeile.startsWith("*") ? ["punkt", zeile.substring(1)]
									: ["text", zeile];
		aktuell.zeilen.push({art, text: htmlZuText(rest.trim())});
	}
	return abschnitte;
};

/** {@code versionTimestamp} aus ManiDroid.json (yyMMddHHmm) als Datum, sonst null. */
export const versionsDatum = (zeitstempel: string | undefined): Date | null => {
	const m = /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(zeitstempel ?? "");
	return m ? new Date(2000 + Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])) : null;
};
