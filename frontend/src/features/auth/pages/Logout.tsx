import { useNavigate } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { useEffect, useState } from "react";


export default function Logout() {
  const navigate = useNavigate();
  const logout = useLogout();
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    const logoutCall = async () => {
      await logout.mutate();
      setWaiting(false);
    }
    logoutCall(); 
  }, []);
  if(!waiting){
    return navigate("/");
  }
  return <>Logging out...</>;
}