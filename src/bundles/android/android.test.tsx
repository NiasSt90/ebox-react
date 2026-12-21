import {render, screen, within} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import {Provider} from "jotai";
import {changelogParsen, versionsDatum} from "./changelog";
import {AndroidAppPage} from "./AndroidAppPage";
import {NavigationList} from "../../components/NavigationList";

const CHANGELOG = `<html>
  <head><style type='text/css'>a { color:#a0a0e0 }</style></head>
  <body>
  	 $ 3.1.0
  		% Version 3.1.0
  		_ 23.12.2026
  		* Mehrere DJs pro Set
  		* Setliste zeigt "A &amp; B"
  		!! Nach dem Update werden alle Sets neu synchronisiert.
  	 $ 3.0.0
  		% Version 3.0.0
  		! Freitext
  		# erstens
  		# zweitens
  	 $ END_OF_CHANGE_LOG
  </body>
</html>`;

test("Changelog wie in der App: Abschnitte, Marker, Entities, HTML-Rahmen ignoriert", () => {
	const a = changelogParsen(CHANGELOG);
	expect(a.map(x => x.version)).toEqual(["3.1.0", "3.0.0"]);
	expect(a[0].zeilen).toEqual([
		{art: "titel", text: "Version 3.1.0"}, {art: "untertitel", text: "23.12.2026"},
		{art: "punkt", text: "Mehrere DJs pro Set"}, {art: "punkt", text: "Setliste zeigt \"A & B\""},
		{art: "hinweis", text: "Nach dem Update werden alle Sets neu synchronisiert."},
	]);
	expect(a[1].zeilen.map(z => z.art)).toEqual(["titel", "text", "nummer", "nummer"]);
});

test("versionTimestamp yyMMddHHmm", () => {
	expect(versionsDatum("2612161419")?.toLocaleDateString("de-DE")).toBe("16.12.2026");
	expect(versionsDatum(undefined)).toBeNull();
});

test("Seite zeigt Version, Download-Link und Changelog", async () => {
	vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(url.endsWith(".json")
		? new Response(JSON.stringify({versionName: "3.0.0", versionTimestamp: "2612161419"}))
		: new Response(CHANGELOG))));
	render(<Provider><MemoryRouter><AndroidAppPage/></MemoryRouter></Provider>);

	expect(await screen.findByText("Version 3.0.0 vom 16.12.2026")).toBeInTheDocument();
	expect(screen.getByRole("link", {name: "Herunterladen (APK)"})).toHaveAttribute("href", "/android/ManiDroid.apk");
	const abschnitte = await screen.findAllByTestId("changelog-abschnitt");
	expect(abschnitte).toHaveLength(2);
	expect(within(abschnitte[0]).getAllByRole("listitem").map(li => li.textContent)).toEqual(["Mehrere DJs pro Set", "Setliste zeigt \"A & B\""]);
	expect(within(abschnitte[0]).getByRole("alert")).toHaveTextContent("neu synchronisiert");
	vi.unstubAllGlobals();
});

test("Nav-Drawer: Filter mit +, Android-App am Ende", () => {
	render(<MemoryRouter><NavigationList filters={[{id: 7, name: "Techno", user: true}]}/></MemoryRouter>);
	expect(screen.getByRole("link", {name: "Neuer Filter"})).toHaveAttribute("href", "/filter/neu");
	const links = screen.getAllByRole("link").map(l => l.textContent);
	expect(links).toEqual(["Home", "Gerade gehört", "Zuletzt gut bewertet", "Artists", "", "Techno", "Android-App"]);
});
