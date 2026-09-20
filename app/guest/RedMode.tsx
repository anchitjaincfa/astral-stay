"use client";
import {useEffect,useState} from "react";
export function RedMode(){const [red,setRed]=useState(false);useEffect(()=>{setRed(sessionStorage.getItem("astral-red-mode")==="on")},[]);function toggle(){const next=!red;setRed(next);sessionStorage.setItem("astral-red-mode",next?"on":"off");document.documentElement.dataset.guestLight=next?"red":"amber";}useEffect(()=>{document.documentElement.dataset.guestLight=red?"red":"amber"},[red]);return <button className="guest-light-toggle" type="button" aria-pressed={red} onClick={toggle}>{red?"Use amber light":"Use red light"}</button>}
