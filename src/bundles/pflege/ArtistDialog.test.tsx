import {render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {MemoryRouter} from "react-router";
import {ArtistPflegeDaten} from "../../api/PflegeApi";
import {ArtistDialog, artistAenderungen} from "./ArtistDialog";

const artist = (teil: Partial<ArtistPflegeDaten> = {}): ArtistPflegeDaten => ({
	nid: 1005, name: "tide machine", aliases: [], country: "uk", artisttype: "normal", lastfm_artistname: "Tide Machine",
	lastfm_nexttry: 0, lastfm_errorcount: 0, djid: 5, genres: [29],
	similar_artists: [{nid: 1001, name: "nova kestrel", match: 1}, {nid: 1004, name: "ilka sommer", match: 0.95}], ...teil,
});

const pflege = vi.hoisted(() => ({api: {artistLesen: vi.fn(), artistBearbeiten: vi.fn()}}));
vi.mock("../../hooks/usePflege", () => ({
	usePflege: () => ({api: () => Promise.resolve(pflege.api)}),
}));
vi.mock("../../hooks/useJunkiesService", () => ({
	useJunkiesService: () => ({
		genres: () => Promise.resolve([
			{tid: 29, vid: 2, vocabulary: "genre", name: "drum-and-bass", parent: 0, weight: 0},
			{tid: 20, vid: 2, vocabulary: "genre", name: "house", parent: 0, weight: 0},
			{tid: 144, vid: 11, vocabulary: "tag", name: "album", parent: 0, weight: 0},
		]),
	}),
}));

test("Genres nur bei Änderung, Reihenfolge egal", () => {
	expect(artistAenderungen(artist({genres: [20, 29]}), artist({genres: [29, 20]}))).toEqual({});
	expect(artistAenderungen(artist(), artist({genres: [29, 20]}))).toEqual({genres: [29, 20]});
	expect(artistAenderungen(artist(), artist({genres: []}))).toEqual({genres: []});
});

test("zeigt Genres und ähnliche Artists, speichert geänderte Genres", async () => {
	pflege.api.artistLesen.mockResolvedValue(artist());
	pflege.api.artistBearbeiten.mockResolvedValue(artist({genres: [29, 20]}));
	const onClose = vi.fn();
	render(<MemoryRouter><ArtistDialog nid={1005} onClose={onClose}/></MemoryRouter>);

	expect(await screen.findByRole("button", {name: "drum-and-bass"})).toBeInTheDocument();
	const aehnliche = screen.getByTestId("artist-aehnliche");
	expect(within(aehnliche).getByRole("link", {name: "nova kestrel 100 %"})).toHaveAttribute("href", "/artist/1001");
	expect(within(aehnliche).getByRole("link", {name: "ilka sommer 95 %"})).toHaveAttribute("href", "/artist/1004");

	await userEvent.click(screen.getByRole("combobox", {name: "Genres"}));
	expect(screen.queryByRole("option", {name: "album"})).not.toBeInTheDocument();
	await userEvent.click(await screen.findByRole("option", {name: "house"}));
	await userEvent.click(screen.getByRole("button", {name: "Speichern"}));

	await waitFor(() => expect(pflege.api.artistBearbeiten).toHaveBeenCalledWith(1005, {genres: [29, 20]}));
	expect(onClose).toHaveBeenCalled();
});
