"use client";
import {useState} from "react";
export function StowPhone(){const [done,setDone]=useState(false);return <section className="guest-card"><p className="guest-kicker">Last light</p><h2>{done?"You’re ready. Look up.":"Stow the phone"}</h2><p>Finish the safety check, lower screen brightness, and let your eyes adjust for twenty minutes.</p>{done?<p className="guest-success" role="status">Field guide checked. Have a quiet night.</p>:<button className="guest-button" onClick={()=>setDone(true)}>I’m ready — stow phone</button>}</section>}
