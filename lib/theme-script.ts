/** Runs before the first paint, so a saved daytime theme never flashes dark. */
export const themeScript = `try{if(localStorage.getItem("vyeos:theme")==="day")document.documentElement.dataset.theme="day"}catch{}`;
