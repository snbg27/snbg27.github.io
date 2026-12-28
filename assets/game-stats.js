/* Facultatif, sans effet sur le jeu si non configuré.
 * Uniquement une URL de projet et une clé publique publishable (ou anon legacy).
 * Ne jamais placer de clé secret/service_role dans un fichier public. */
(() => {
  const URL = ""; // ex. https://xxxxxxxx.supabase.co
  const KEY = ""; // sb_publishable_... (ou clé anon historique)
  const enabled = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(URL) && !!KEY;
  let run = null;
  const seconds = value => Math.max(0, Math.min(86400, Math.round(Number(value)||0)));
  function send(r, done) {
    if (!enabled || !r) return;
    const headers = {"Content-Type":"application/json",apikey:KEY};
    if (KEY.split(".").length === 3) headers.Authorization = "Bearer " + KEY;
    fetch(URL + "/rest/v1/rpc/enregistrer_partie_mariage",{
      method:"POST",headers,keepalive:true,referrerPolicy:"no-referrer",
      body:JSON.stringify({p_id:r.id,p_mode:r.mode,p_seconds:r.seconds,p_completed:done})
    }).catch(()=>{}); // L'absence de réseau ne bloque jamais le jeu.
  }
  window.WeddingStats = {
    start(mode, oldDuration) {
      this.abandon(oldDuration);
      if (!enabled || !globalThis.crypto?.randomUUID || !["family","challenge"].includes(mode)) return;
      run = {id:crypto.randomUUID(), mode, seconds:0, last:0};
      send(run,false);
    },
    tick(duration) {
      if (!run) return;
      run.seconds = Math.max(run.seconds,seconds(duration));
      if (run.seconds-run.last >= 20) {run.last=run.seconds;send(run,false);}
    },
    finish(duration) {
      if (!run) return;
      run.seconds=Math.max(run.seconds,seconds(duration));send(run,true);run=null;
    },
    abandon(duration) {
      if (!run) return;
      run.seconds=Math.max(run.seconds,seconds(duration));send(run,false);run=null;
    }
  };
  addEventListener("pagehide",()=>{if(run)send(run,false);});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&run)send(run,false);});
})();
