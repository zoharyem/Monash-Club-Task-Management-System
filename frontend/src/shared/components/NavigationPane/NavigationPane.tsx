import { NavigationPaneButton } from "./NavigationButtons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faFolder, faList} from "@fortawesome/free-solid-svg-icons";


export function NavigationPane() {
  return (
    <div className="navigationPane" >
      <NavigationPaneButton 
        label = "My DashBoard"
        icon={<FontAwesomeIcon icon={faUser} size = "2x"/>} //TODO change image 
        onClick={() => console.log("My DashBoard button clicked on navigation pane")}
      />
      <NavigationPaneButton
        label = "My Projects"
        icon={<FontAwesomeIcon icon={faFolder} size = "2x"/>} //TODO change image
        onClick={() => console.log("My Projects button clicked on navigation pane")}
      />
      <NavigationPaneButton
        label = "My Tasks"
        icon={<FontAwesomeIcon icon = {faList} size = "2x"/>} //TODO change image
        onClick={() => console.log("My Tasks button clicked on navigation pane")}
      />
    </div>
  );
}