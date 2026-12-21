import {useEffect, useState} from "react";
import {useParams} from "react-router";
import {useJunkiesService} from "../../hooks/useJunkiesService";
import {useAtom} from "jotai";
import {pageTitleAtom} from "../../context/atoms";
import {useSuchListe, useToolbarSuche} from "../../hooks/useToolbarSuche";
import {SetCardList} from "./SetCardList";
import {EBoxFilter} from "../../hooks/types";
import {Button} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import {Link} from "react-router";
import useAuthService from "../../hooks/useAuthService";
import {darfAendern, istAdmin} from "../filtereditor/filterModel";

export const SetCardListContainer = () => {
	const junkiesApi = useJunkiesService()
	const auth = useAuthService()
	const id = Number(useParams().id)
	const [ filterDefinition, setFilterDefinition ] = useState<EBoxFilter|undefined>();
	const [ , setPageTitle] = useAtom(pageTitleAtom);
	const suche = useToolbarSuche(filterDefinition ? `In Filter ${filterDefinition.filtername} suchen…` : "Im Filter suchen…");
	const {sets, weiter, geladen} = useSuchListe((s, page) => junkiesApi.setlist({filterid: id, page, s}), suche, id);

	useEffect(() => {
		console.log("Load FilterDEF for Filter", id);
		junkiesApi.filterlist(id).then((res: EBoxFilter[]) => {
			if (res.length === 1) {
				console.log("Filter", res[0])
				setFilterDefinition(() => res[0]);
				setPageTitle((t) => "Filter " + res[0].filtername);
			}
		})
	}, [junkiesApi,id,setPageTitle])

	const bearbeiten = filterDefinition && darfAendern(filterDefinition.is_preset === true, istAdmin(auth.user)) &&
		<Button size="small" startIcon={<EditIcon/>} component={Link} to={`/filter/${id}/bearbeiten`}>Bearbeiten</Button>;
	return <SetCardList sets={sets} filter={filterDefinition} kopfAktion={bearbeiten} onNextPage={weiter}
						suche={suche} geladen={geladen}/>
}
