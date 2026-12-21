import {Fragment, useEffect, useState} from "react";
import {Alert, Box, Button, Card, CardContent, CircularProgress, Stack, Typography} from "@mui/material";
import AndroidIcon from "@mui/icons-material/Android";
import DownloadIcon from "@mui/icons-material/Download";
import {useAtom} from "jotai";
import {pageTitleAtom} from "../../context/atoms";
import {ChangelogAbschnitt, changelogParsen, versionsDatum} from "./changelog";

/** Stable-Variante der App; edge leitet /android/ an die Ablage der App weiter (gleicher Ursprung, kein CORS). */
export const APP_BASIS = "/android";

interface AppVersion {
	versionName?: string;
	versionTimestamp?: string;
}

/** Seite /android: Download der Android-App (stable) und ihr Changelog. */
export const AndroidAppPage = () => {
	const [, setPageTitle] = useAtom(pageTitleAtom);
	const [version, setVersion] = useState<AppVersion | null>(null);
	const [abschnitte, setAbschnitte] = useState<ChangelogAbschnitt[] | null>(null);
	const [fehler, setFehler] = useState(false);

	useEffect(() => setPageTitle("Android-App"), [setPageTitle]);
	useEffect(() => {
		let aktuell = true;
		const laden = (datei: string) => fetch(`${APP_BASIS}/${datei}`, {cache: "no-cache"})
			.then(r => r.ok ? r : Promise.reject(new Error("HTTP " + r.status)));
		laden("ManiDroid.json").then(r => r.json()).then(v => aktuell && setVersion(v)).catch(() => aktuell && setVersion({}));
		laden("changelog.txt").then(r => r.text()).then(t => aktuell && setAbschnitte(changelogParsen(t)))
			.catch(() => aktuell && setFehler(true));
		return () => {
			aktuell = false;
		};
	}, []);

	const datum = versionsDatum(version?.versionTimestamp);
	return <Stack spacing={2} sx={{maxWidth: 900, mx: "auto", pb: 16}}>
		<Card>
			<CardContent>
				<Stack direction="row" spacing={2} sx={{alignItems: "center"}}>
					<AndroidIcon fontSize="large" color="success"/>
					<Box sx={{flex: 1}}>
						<Typography variant="h5" component="h1">ElectroBox für Android</Typography>
						<Typography variant="body2" color="text.secondary" data-testid="app-version">
							{version?.versionName ? `Version ${version.versionName}` : "Aktuelle Version"}
							{datum && ` vom ${datum.toLocaleDateString("de-DE")}`}
						</Typography>
					</Box>
				</Stack>
				<Button variant="contained" startIcon={<DownloadIcon/>} href={`${APP_BASIS}/ManiDroid.apk`} download sx={{mt: 2}}>
					Herunterladen (APK)
				</Button>
				<Typography variant="body2" color="text.secondary" sx={{mt: 1}}>
					Beim ersten Installieren fragt Android, ob der Browser Apps installieren darf. Updates meldet die App danach selbst.
				</Typography>
			</CardContent>
		</Card>
		<Card>
			<CardContent>
				<Typography variant="h6" component="h2" gutterBottom>Neuerungen</Typography>
				{fehler && <Alert severity="warning">Der Changelog ist gerade nicht erreichbar.</Alert>}
				{!fehler && abschnitte === null && <CircularProgress size={24}/>}
				{abschnitte?.map(a => <Box key={a.version} sx={{mb: 3}} data-testid="changelog-abschnitt">
					<Abschnitt abschnitt={a}/>
				</Box>)}
			</CardContent>
		</Card>
	</Stack>;
};

const Abschnitt = ({abschnitt}: {abschnitt: ChangelogAbschnitt}) => {
	const titel = abschnitt.zeilen.find(z => z.art === "titel")?.text ?? `Version ${abschnitt.version}`;
	const untertitel = abschnitt.zeilen.filter(z => z.art === "untertitel").map(z => z.text).join(" · ");
	// aufeinanderfolgende Einträge gleicher Listenart zu einer Liste zusammenfassen
	const bloecke: {art: string; texte: string[]}[] = [];
	for (const z of abschnitt.zeilen.filter(z => z.art !== "titel" && z.art !== "untertitel")) {
		const letzter = bloecke[bloecke.length - 1];
		if (letzter && letzter.art === z.art && (z.art === "punkt" || z.art === "nummer")) {
			letzter.texte.push(z.text);
		} else {
			bloecke.push({art: z.art, texte: [z.text]});
		}
	}
	return <>
		<Typography variant="subtitle1" component="h3" sx={{fontWeight: "bold"}}>{titel}</Typography>
		{untertitel && <Typography variant="caption" color="text.secondary">{untertitel}</Typography>}
		{bloecke.map((b, i) => <Fragment key={i}>
			{b.art === "hinweis" && <Alert severity="warning" sx={{my: 1}}>{b.texte[0]}</Alert>}
			{b.art === "text" && <Typography variant="body2" color="text.secondary" sx={{my: 1}}>{b.texte[0]}</Typography>}
			{(b.art === "punkt" || b.art === "nummer") && <Box component={b.art === "punkt" ? "ul" : "ol"} sx={{my: 1, pl: 3}}>
				{b.texte.map((t, j) => <Typography component="li" variant="body2" key={j}>{t}</Typography>)}
			</Box>}
		</Fragment>)}
	</>;
};
