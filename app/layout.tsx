import type {Metadata} from "next";import "./globals.css";import {Nav,Footer} from "./components";
export const metadata:Metadata={title:{default:"Astral Stay — Places worth looking up for",template:"%s — Astral Stay"},description:"A field index of remarkable stays, scored for dark skies, quiet, and access to wild places."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><div className="grain"/><Nav/><main>{children}</main><Footer/></body></html>}
