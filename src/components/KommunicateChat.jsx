import { useEffect } from 'react'

export default function KommunicateChat() {
  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.async = true
    script.innerHTML = `
      (function(d, m) {
        var kommunicateSettings = {
          appId: "${import.meta.env.VITE_KOMMUNICATE_APP_ID || 'YOUR_APP_ID'}",
          popupWidget: true,
          automaticChatOpenOnNavigation: true
        };
        var s = document.createElement("script");
        s.type = "text/javascript";
        s.async = true;
        s.src = "https://widget.kommunicate.io/v2/kommunicate.app";
        var h = document.getElementsByTagName("head")[0];
        h.appendChild(s);
        window.kommunicate = m;
        m._globals = kommunicateSettings;
      })(document, window.kommunicate || {});
    `
    document.head.appendChild(script)
    return () => {
      document.head.removeChild(script)
    }
  }, [])

  return null
}
