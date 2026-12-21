import {render, screen} from "@testing-library/react";
import {useState} from "react";
import {EBoxSet} from "../../hooks/types";
import {kartenSchluessel, SetCardList} from "./SetCardList";

// wie die echte Karte: merkt sich ihr Set beim ersten Anzeigen
vi.mock("./SetCardContainer", () => ({
	SetCardContainer: ({cardData}: {cardData: EBoxSet}) => {
		const [set] = useState(cardData);
		return <div data-testid="karte">{set.title}</div>;
	},
}));
vi.mock("react-waypoint", () => ({Waypoint: () => null}));

const set = (nid: number, title: string) => ({nid, title} as EBoxSet);

test("nach dem Filtern zeigt jede Karte ihr eigenes Set", () => {
	const alle = [set(261700, "xyzaaa"), set(182537, "test upload"), set(172830, "test"), set(154684, "u96 das boot")];
	const {rerender} = render(<SetCardList sets={alle} title="Meine Sets" onNextPage={() => undefined}/>);
	rerender(<SetCardList sets={[alle[1], alle[2]]} title="Meine Sets" onNextPage={() => undefined}/>);
	expect(screen.getAllByTestId("karte").map(k => k.textContent)).toEqual(["test upload", "test"]);
});

test("doppelte Sets bekommen eigene keys", () => {
	expect(kartenSchluessel([set(1, "a"), set(2, "b"), set(1, "a")])).toEqual(["1", "2", "1-2"]);
});
