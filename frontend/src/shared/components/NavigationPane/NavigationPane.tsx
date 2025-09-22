import { NavigationPaneButton } from "./NavigationButtons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faFolder, faList, faCrown } from "@fortawesome/free-solid-svg-icons";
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
    <div className={`bg-gray-200 p-1 ${className || ""}`} >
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

      {/* Club Admin Section */}
      {adminClubs && adminClubs.length > 0 && (
        <div className="border-t border-gray-300 my-2 pt-2">
          <div className="text-xs font-semibold text-gray-600 mb-1 px-2">Club Admin</div>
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

      <div className="border-t border-gray-300 my-2 pt-2">
        <InviteCodeInput />
      </div>

      <NavigationPaneButton
        label="LOG OUT"
        onClick={() => { console.log("Logging Out"); navigate("/logout") }}
      />
    </div>
  );
}