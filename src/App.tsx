import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import './App.css'
import MenuBar from './components/menu-bar/MenuBar'
import BrowserWindow from './components/browser/BrowserWindow'
import Dock from "./components/dock/Dock.tsx";
import Desktop from "./components/desktop/Desktop.tsx";

type PublicNoticePlacement = "menu-bar" | "dock" | "contact"
type PublicNotice = { placement: PublicNoticePlacement; trigger: HTMLButtonElement }

export default function App() {
    const [loading, setLoading] = useState(true)
    const [browserOpen, setBrowserOpen] = useState(true)
    const [focusedAppName, setFocusedAppName] = useState<string | null>("potato browser")
    const [helpOpen, setHelpOpen] = useState(false)
    const [currentModeIsDark, setCurrentModeIsDark] = useState(true) //dark mode by default
    const [isMaximized, setIsMaximized] = useState(false)
    const [selectedActiveTab, setSelectedActiveTab] = useState(0)
    const [dockOpenTempo, setOpenTempo] = useState(false)
    const [openPopup, setOpenPopup] = useState<"new-tab" | PublicNotice | null>(null)
    const popupRef = useRef<HTMLDivElement>(null)
    const publicNotice = openPopup === "new-tab" ? null : openPopup

    useLayoutEffect(() => {
        const popup = popupRef.current
        const desktop = popup?.parentElement
        if (!publicNotice || !popup || !desktop) return

        const {placement, trigger} = publicNotice
        const bar = placement === "contact" ? null : trigger.closest(`.${placement}`)
        const gap = 4

        const positionPopup = () => {
            if (!trigger.isConnected) return

            const bounds = desktop.getBoundingClientRect()
            const anchor = trigger.getBoundingClientRect()
            const barBounds = bar?.getBoundingClientRect() ?? anchor
            const width = popup.offsetWidth
            const height = popup.offsetHeight
            let left = anchor.left
            let top = anchor.top

            if (placement === "menu-bar") {
                top = barBounds.bottom
            } else if (placement === "dock") {
                left += (anchor.width - width) / 2
                top = barBounds.top - height - gap
            } else {
                left = anchor.right + gap
                if (left + width > bounds.right) {
                    if (anchor.left - bounds.left >= width + gap) {
                        left = anchor.left - width - gap
                    } else {
                        top = anchor.bottom + height + gap <= bounds.bottom
                            ? anchor.bottom + gap
                            : anchor.top - height - gap
                    }
                }
            }

            left = Math.max(bounds.left, Math.min(left, bounds.right - width))
            top = Math.max(bounds.top, Math.min(top, bounds.bottom - height))
            popup.style.setProperty("--popup-left", `${left - bounds.left}px`)
            popup.style.setProperty("--popup-top", `${top - bounds.top}px`)
        }

        positionPopup()
        window.addEventListener("resize", positionPopup)
        return () => window.removeEventListener("resize", positionPopup)
    }, [publicNotice, isMaximized])

    function closeBrowser() {
        setBrowserOpen(false)
        setFocusedAppName("potato OS")
        setSelectedActiveTab(0)
        setOpenTempo(false)
        if (openPopup === "new-tab" || publicNotice?.placement === "contact") setOpenPopup(null)
    }

    function openBrowser() {
        setBrowserOpen(true)
        setFocusedAppName("potato browser")
    }

    function openContact() {
        setSelectedActiveTab(2)
        openBrowser()
    }

    function changeBrowserTab(tab: number) {
        setSelectedActiveTab(tab)
        if (tab !== 2 && publicNotice?.placement === "contact") setOpenPopup(null)
    }

    function openTempoCard() {
        changeBrowserTab(1)
        setOpenTempo(true)
        openBrowser()
        setTimeout(() => {
            setOpenTempo(false)
        }, 300) //reset state so tempo card doesnt open by itself next time
    }

    //TODO: modify things for dark/light mode visually
    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false) //function to call when timer runs out
        }, 967) //TODO: add load only the first 2 times of visit

        return () => clearTimeout(timer)
    }, []) //empty dependency array means this effect runs only once, not every react render

    return <>  {loading &&
        <div className="loading-main">
            <img className="potato-icon" alt="a" src="/assets/system/potato-icon.png"/>
            <div className="loading-text">emtato loading..</div>
            <div className="loading-bar">
                <div className="loading-bar-fill"></div>
            </div>
            <div className="mobile-tip">tip: Best viewed on a computer</div>

        </div>}
        <div className="os-main">
            <MenuBar
                focusedAppName={focusedAppName}
                currentModeIsDark={currentModeIsDark}
                onToggleMode={() => setCurrentModeIsDark(modeIsDark => !modeIsDark)}
                onOpenHelp={() => setHelpOpen(true)}
                onOpenPublicNotice={({currentTarget}) => setOpenPopup({placement: "menu-bar", trigger: currentTarget})}
            />

            {/* rest of OS*/
            }
            <img className="os-main-background" alt="a" src="/assets/system/desktop/toronto.jpg"/>
            <div className="desktop-note-public">NOTE: this is the public version of my portfolio <br /> so theres less personal info. contact me directly!</div>
            {browserOpen && <BrowserWindow
                isOpen={browserOpen}
                onClose={closeBrowser}
                isBig={isMaximized}
                maximize={() => setIsMaximized(true)}
                minimize={() => setIsMaximized(false)}
                selectedActiveTab={selectedActiveTab}
                appSaysOpen={dockOpenTempo}
                onTabChange={changeBrowserTab}
                onNewTab={() => setOpenPopup("new-tab")}
                onOpenPublicNotice={({currentTarget}) => setOpenPopup({placement: "contact", trigger: currentTarget})}
            />}
            <Dock openBrowserCallback={openBrowser} openContact={openContact} openTempo={openTempoCard}
                  onOpenPublicNotice={({currentTarget}) => setOpenPopup({placement: "dock", trigger: currentTarget})}
                  browserOpen={browserOpen}/>
            <Desktop openBrowserCallback={openBrowser}/>
            {openPopup &&
                <div ref={popupRef} className={publicNotice ? "desktop-popup desktop-popup-anchored" : "desktop-popup"}
                     role="dialog" aria-labelledby="desktop-popup-title"
                     aria-describedby="desktop-popup-text">
                    <img className="desktop-popup-background" alt="" src="/assets/system/error-window.png"/>
                    <div className="desktop-popup-header" id="desktop-popup-title">
                        {openPopup === "new-tab" ? "error :<" : "notice"}
                    </div>
                    <div className="desktop-popup-text" id="desktop-popup-text">
                        {openPopup === "new-tab"
                            ? <>sorry i dont have enough ram for 4 tabs .-. <br/><br/> have u seen the prices ? :o</>
                            : "This is the public version of my portfolio so theres less personal info. contact me directly!"}
                    </div>
                    <button type="button" className="desktop-popup-close-button" aria-label="Close popup"
                            onClick={() => setOpenPopup(null)} autoFocus>
                        <img alt="" src="/assets/system/close-icon.png"/>
                    </button>
                </div>}
        </div>
    </>
}
