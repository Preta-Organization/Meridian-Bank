/**
 * Shows, in each Preta placement on the page, the candidate Preta picked (Way A for a CMS placement).
 * An inline script right after the Preta loader tag: the loader writes window.preta.slots in its first
 * pass, before the body is parsed, so the right hero is the first one painted (no flicker).
 *
 *   preta.slots.home_hero = { owner: "sanity", ext: "t1-page-home", scope: "kvt8v0pw/production", … }
 *   → one <style>: in [data-preta-placement="home_hero"], hide "site", show "kvt8v0pw/production|t1-page-home"
 *
 * The rule only applies when that candidate is in the page (:has), so an unknown candidate, owner
 * site / preta / hidden / "*", no scope (an older loader) or no Preta at all leave the site's own content.
 * A later 'preta:slots' event is handled the same way.
 */
const SCRIPT = `(function(){try{
var S=/^[a-z0-9]{1,32}\\/[a-z0-9][a-z0-9_-]{0,63}$/,X=/^[A-Za-z0-9._:#-]{1,200}$/,N=/^[a-z][a-z0-9_]{0,63}$/,done={};
function pick(slots){if(!slots||typeof slots!=="object")return;var css="";
for(var name in slots){if(!N.test(name)||done[name])continue;var e=slots[name];
if(!e||typeof e.owner!=="string"||/^(\\*|site|preta|hidden)$/.test(e.owner)||typeof e.scope!=="string"||!S.test(e.scope)||typeof e.ext!=="string"||!X.test(e.ext))continue;
var p='[data-preta-placement="'+name+'"]',c='[data-preta-candidate="'+e.scope+"|"+e.ext+'"]';
css+=p+":has(>"+c+')>[data-preta-candidate="site"]{display:none!important}'+p+">"+c+"{display:block!important}";done[name]=1;}
if(css){var s=document.createElement("style");s.setAttribute("data-preta-placement-pick","");s.textContent=css;(document.head||document.documentElement).appendChild(s);}}
var w=window.preta;if(w&&w.slotsReady)pick(w.slots);
document.addEventListener("preta:slots",function(ev){pick((ev&&ev.detail)||(window.preta&&window.preta.slots));});
}catch(e){}})();`;

export function PlacementPick() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
