import './dockApp.css'
import {type MouseEventHandler, useState} from "react";

interface DockAppProps {
    src: string
    onClick?: MouseEventHandler<HTMLButtonElement>
    href?: string
    rotate?: boolean
    mobileHide?: boolean
    hoverText: string
    browserOpen: boolean
}

export default function DockApp({
                                    src, onClick, href, hoverText,
                                    rotate = false, mobileHide, browserOpen
                                }: DockAppProps) {
    const icon = <img className={rotate ? "app-icon app-icon-rotate" : "app-icon"} alt="a" src={src}/>
    const [isHovered, setIsHovered] = useState(false)

    return <div className={`app-wrapper mobileHide-${mobileHide}`} onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}>
        {href &&
            <a className="app-button" href={href} target="_blank"
            >{icon}</a>}
        {!href && onClick &&
            <button type="button" className="app-button" aria-label={hoverText} onClick={onClick}>{icon}</button>}
        {!href && !onClick && <div className="app-button">{icon}</div>}
        {isHovered && <div className={`app-icon-hoverText browserOpen-${browserOpen}`}>{hoverText}</div>}
    </div>
}
