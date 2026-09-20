import type {Metadata} from "next";import {RedMode} from "../../guest/RedMode";
export const metadata:Metadata={title:{default:"Sample guest guide",template:"%s — Astral Stay"},robots:{index:false,follow:false,nocache:true}};
export default function DemoLayout({children}:{children:React.ReactNode}){return <div className="guest-shell"><div className="guest-toolbar"><span>Private-link demo</span><RedMode/></div>{children}</div>}
