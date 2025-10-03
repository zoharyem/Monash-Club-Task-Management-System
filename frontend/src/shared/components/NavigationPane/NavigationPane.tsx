import { NavigationPaneButton } from "./NavigationButtons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faFolder, faList, faCrown, faSignOutAlt, faBarsProgress } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useAdminClubs } from "@/features/clubadmin/hooks/useAdminClubs";
import { InviteCodeInput } from "@/features/clubadmin/components/InviteCodeInput";

interface NavigationPaneProps {
  className?: string;
}


export function NavigationPane({ className }: NavigationPaneProps) {
  const navigate = useNavigate()
  const { adminClubs } = useAdminClubs()

  return (
    <div className={`bg-gray-50 border-r border-gray-200 p-2 ${className || ""}`} >
      <NavigationPaneButton
        label="My DashBoard"
        icon={<FontAwesomeIcon icon={faUser} size="2x" />}
        onClick={() => { console.log("My DashBoard button clicked on navigation pane"), navigate("/") }}
      />
      <NavigationPaneButton
        label="My Projects"
        icon={<FontAwesomeIcon icon={faFolder} size="2x" />}
        onClick={() => { console.log("My Projects button clicked on navigation pane"), navigate("/projects") }}
      />
      <NavigationPaneButton
        label="My Tasks"
        icon={<FontAwesomeIcon icon={faList} size="2x" />}
        onClick={() => { console.log("My Tasks button clicked on navigation pane"), navigate("/tasks") }}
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

      {/* Club Admin Section */}
      {adminClubs && adminClubs.length > 0 && (
        <div className="border-t border-gray-200 my-3 pt-3">
          <div className="text-xs font-bold text-gray-700 mb-2 px-2 uppercase tracking-wide">Club Admin</div>
          {adminClubs.map((club) => (
            <NavigationPaneButton
              key={club.id}
              label={club.club_name}
              icon={<FontAwesomeIcon icon={faCrown} size="lg" />}
              onClick={() => navigate(`/club-admin/${club.club_slug}`)}
            />
          ))}
        </div>
      )}

      <div className="border-t border-gray-200 my-3 pt-3">
        <InviteCodeInput />
      </div>

      <div className="border-t border-gray-200 my-3 pt-3">
        <button
          onClick={() => { console.log("Logging Out"); navigate("/logout") }}
          className="flex flex-col items-center justify-center w-16 h-16 p-1 m-2 text-red-600 text-xs cursor-pointer hover:bg-red-50 hover:text-red-700 rounded-lg border border-red-200 hover:border-red-300 transition-all duration-200 group"
        >
          <FontAwesomeIcon
            icon={faSignOutAlt}
            size="lg"
            className="mb-1 group-hover:scale-110 transition-transform duration-200"
          />
          <span className="font-semibold text-center leading-tight">Logout</span>
        </button>
      </div>
    </div>
  );
}