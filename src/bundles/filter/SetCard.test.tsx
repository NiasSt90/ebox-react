import {render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import SetCard from "./SetCard";
import {EBoxSet} from "../../hooks/types";

const set = (extra: Partial<EBoxSet>): EBoxSet => ({
	nid: 99455, title: "altes set", duration: new Date(3600 * 1000), created: new Date(2016, 1, 1), bookmarked: false,
	artists: [1], artistDetails: [{nid: 1, djid: 1, name: "dj", artwork: {large: "l.jpg"}}],
	tracks: [{nid: 99455, title: "t", url: "u"}], ...extra,
} as EBoxSet);

const zeige = (s: EBoxSet) => render(<MemoryRouter>
	<SetCard nummer={1} cardData={s} playAction={vi.fn()} enqueueAction={vi.fn()} bookmarkAction={vi.fn()}/>
</MemoryRouter>);

test("deaktiviertes Set: als deaktiviert markiert, Abspielen, Anhängen, Bookmark aus", () => {
	zeige(set({status: 0, tracks: []}));
	expect(screen.getByText(/^deaktiviert · /)).toBeInTheDocument();
	expect(screen.getByLabelText("play/pause")).toBeDisabled();
	expect(screen.getByLabelText("enqueue")).toBeDisabled();
	expect(screen.getByLabelText("bookmark")).toBeDisabled();
});

test("unfertiges Set gilt nicht als deaktiviert", () => {
	zeige(set({status: 0, pflege: {unfertig: true} as EBoxSet["pflege"]}));
	expect(screen.queryByText(/deaktiviert/)).toBeNull();
	expect(screen.getByLabelText("play/pause")).toBeEnabled();
});
