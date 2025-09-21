import { NavigationPaneButton } from "./NavigationButtons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faFolder, faList, faBarsProgress} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import { useLogout } from "@/features/auth/hooks/useLogout";

interface NavigationPaneProps {
  className?: string;
}


export function NavigationPane({ className }: NavigationPaneProps) {
  const navigate = useNavigate()

  return (
    <div className={`bg-gray-200 p-1 ${className || ""}`} >
      <NavigationPaneButton 
        label = "My DashBoard"
        icon={<FontAwesomeIcon icon={faUser} size = "2x"/>} 
        onClick={() => {console.log("My DashBoard button clicked on navigation pane"), navigate("/")}}
      />
      <NavigationPaneButton
        label = "My Projects"
        icon={<FontAwesomeIcon icon={faFolder} size = "2x"/>} 
        onClick={() => {console.log("My Projects button clicked on navigation pane") , navigate("*")}}
      />
      <NavigationPaneButton
        label = "My Tasks"
        icon={<FontAwesomeIcon icon = {faList} size = "2x"/>}
        onClick={() => {console.log("My Tasks button clicked on navigation pane"), navigate("/tasks")}}
      />
      <NavigationPaneButton
        label = "Managment"
        icon={<FontAwesomeIcon icon = {faBarsProgress} size = "2x"/>}
        onClick={() => {console.log("Management button clicked on navigation pane"), navigate("/management")}}
      />
      <NavigationPaneButton
        label = "LOG OUT"
        onClick={() => {console.log("Logging Out"); navigate("/logout")}}
      />
    </div>
  );
}