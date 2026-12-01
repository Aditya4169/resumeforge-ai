import  {useState}from 'react';
import {useNavigate, Link} from "react-router";
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth';


const Login = () =>{

    const {loading, error, handleLogin} = useAuth();
    const navigate = useNavigate();
    const [email, setEmail]  = useState("");
    const [password, setPassword]  = useState("");



    const handleSubmit = async (e)=>{
        e.preventDefault();

        const success = await handleLogin({email, password})

        // FIX: login fail hone par navigate mat karo, error form par dikhega
        if(success){
            navigate("/")
        }
    }
    if(loading){
        return(<main>Loading............</main>)
    }
    return(
        <main>

            <div className="form-container">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        {/* FIX: id add kiya (label click par focus), value add kiya (loading ke baad text na ude) */}
                        <input
                        value={email}
                        onChange={(e)=>{setEmail(e.target.value)}}
                        type="email" id="email" name='email' placeholder='enter email address' required/>
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input 
                        value={password}
                        onChange={(e)=>{setPassword(e.target.value)}}
                        type="password" id="password" name="password" placeholder='enter password' required/>
                    </div>

                    {error && (
                        <p className="form-error" role="alert" style={{ color: "#ef4444" }}>
                            {error}
                        </p>
                    )}

                    <button className='button primary-button'>Login</button>
                </form>
                <p>Don't have an account ? <Link to={"/register"}>Register</Link></p>

            </div>
        </main>
    )
}
export default Login;