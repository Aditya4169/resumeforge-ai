import {useEffect, useState} from "react"
import { useContext } from "react";
import { AuthContext } from "../services/auth.context";
import { login, register, logout, getMe } from "../services/auth.api";

// FIX: useAuth() Protected, Login aur Register teeno mein use hota hai,
// isliye getMe() har baar chal raha tha. Ab ye sirf ek baar (app load par) chalega.
let isUserFetched = false;

export const useAuth = ()=> {
    const context = useContext(AuthContext);

    const {user, setUser, loading, setLoading} = context;

    // FIX: pehle error user ko dikhta hi nahi tha, ab Login/Register isse dikha sakte hain
    const [error, setError] = useState("");

    // true return karta hai agar login ho gaya, warna false
    const handleLogin = async ({email, password})=>{
        setLoading(true);
        setError("");
        try{

            const data = await login({email, password})

            // auth.api.js error ko andar hi pakad leta hai aur undefined return karta hai
            if(!data?.user){
                setError("Login failed. Please check your email and password.");
                return false;
            }

            setUser(data.user);
            return true;
        }
        catch(err){
            console.log(err);
            setError("Something went wrong. Please try again.");
            return false;
        }
        finally{
            setLoading(false);
        }
    }

    // true return karta hai agar register ho gaya, warna false
    const handleRegister = async({username, email, password}) =>{
        setLoading(true);
        setError("");
        try{

            const data = await register({username, email, password})

            if(!data?.user){
                setError("Registration failed. The email or username may already be taken.");
                return false;
            }

            setUser(data.user);
            return true;
        }catch(err){
            console.log(err);
            setError("Something went wrong. Please try again.");
            return false;
        }
        finally{

            setLoading(false);
        }
    }
    const handleLogout = async ()=>{
        setLoading(true);
        setError("");
        try{

            await logout();
            setUser(null);
        }catch(err){
            console.log(err);
            setError("Logout failed. Please try again.");
        }finally{
            setLoading(false);
        }
    }

    useEffect(() => {
        // FIX: pehle hi check ho chuka ho to dobara server ko call mat karo
        if (isUserFetched) {
            return;
        }
        isUserFetched = true;

        const getAndSetUser = async () => {
            try {
                const data = await getMe();
                setUser(data?.user || null);
            } catch (error) {
                console.error(error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        getAndSetUser();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return{user, loading, error, handleRegister, handleLogin, handleLogout}



}