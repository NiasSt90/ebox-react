import {Divider, IconButton, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Tooltip} from "@mui/material";
import {Link} from "react-router";
import HomeIcon from "@mui/icons-material/Home";
import FolderSharedIcon from '@mui/icons-material/FolderShared';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import AddIcon from '@mui/icons-material/Add';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import LibraryMusicIcon from '@mui/icons-material/LibraryMusic';
import BlockIcon from '@mui/icons-material/Block';
import AndroidIcon from '@mui/icons-material/Android';

const Eintrag = ({to, icon, text}) =>
	<ListItemButton component={Link} to={to}>
		<ListItemIcon>{icon}</ListItemIcon>
		<ListItemText primary={text}/>
	</ListItemButton>;

/**
 * Gliederung: besondere Seiten, Pflege-Presets (E6, nur mit Rolle Uploader bzw. Admin), Filter mit „+“ für einen neuen
 * Filter (wie in der Android-App), zuletzt die App selbst.
 */
export const NavigationList = ({filters, meineSets = false, deaktivierteSets = false}) => {
	return <List>
		<Eintrag to="/home" icon={<HomeIcon/>} text="Home"/>
		<Eintrag to="/playing" icon={<HeadphonesIcon/>} text="Gerade gehört"/>
		<Eintrag to="/lastgood" icon={<ThumbUpIcon/>} text="Zuletzt gut bewertet"/>
		<Eintrag to="/artists" icon={<PersonSearchIcon/>} text="Artists"/>
		{(meineSets || deaktivierteSets) && <Divider component="li" sx={{my: 1}}/>}
		{meineSets && <Eintrag to="/meinesets" icon={<LibraryMusicIcon/>} text="Meine Sets"/>}
		{deaktivierteSets && <Eintrag to="/deaktiviertesets" icon={<BlockIcon/>} text="Deaktivierte Sets"/>}
		<Divider component="li" sx={{my: 1}}/>
		<ListSubheader sx={{display: "flex", alignItems: "center", justifyContent: "space-between", lineHeight: "40px"}}>
			Filter
			<Tooltip title="Neuer Filter">
				<IconButton size="small" edge="end" component={Link} to="/filter/neu" aria-label="Neuer Filter">
					<AddIcon fontSize="small"/>
				</IconButton>
			</Tooltip>
		</ListSubheader>
		{filters.map(({id, name, user}, i) =>
			<Eintrag key={i} to={"/filter/" + id} icon={user ? <FolderSpecialIcon/> : <FolderSharedIcon/>} text={name}/>)}
		<Divider component="li" sx={{my: 1}}/>
		<Eintrag to="/android" icon={<AndroidIcon/>} text="Android-App"/>
	</List>
}
