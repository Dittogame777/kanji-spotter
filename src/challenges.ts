type Pair = { normal: string; odd: string };
type Theme = { name: string; pairs: Pair[] };
type Stage = Pair & { size: number; seconds: number };
const endless = "エンドレス";
const ranksUrl = import.meta.env.PROD ? "https://nkkcrkubedgsohltcbro.supabase.co/functions/v1/ranks" : "./api/ranks";
const rankHeaders: Record<string,string> = import.meta.env.PROD
  ? { apikey: "sb_publishable_7CVNOi3Bk3J5E9teIO8Njg_1JNYHfKi" } : {};
const daily = "今日の漢字";
const chaos = "おふざけ";
const curse = "呪われた漢字";
const secret = "レベル12";
const custom = "自作ステージ";
const dateJP = () => new Date(Date.now() + 9 * 3600000).toISOString();
const midnight = () => dateJP().slice(11,13) === "00";
const unlocked = () => localStorage.getItem("achievement.level11ImpossibleClear") === "true";
const valid = (s: Stage) => [s.normal,s.odd].every(c => /^\p{Script=Han}$/u.test(c))
  && s.normal !== s.odd && Number.isInteger(s.size) && s.size >= 2 && s.size <= 12
  && Number.isInteger(s.seconds) && s.seconds >= 3 && s.seconds <= 180;

function element<K extends keyof HTMLElementTagNameMap>(tag: K, label = "") {
  const el = document.createElement(tag);
  el.textContent = label;
  return el;
}
function button(label: string, action: () => void) {
  const b = element("button",label);
  b.onclick = action;
  return b;
}

export class Challenges {
  private root = element("section");
  private timer = 0;
  private theme = "";
  private started = 0;
  active = false;

  constructor(private themes: Theme[], private home: () => void, private openThemes: () => void) {
    this.root.id = "challenge";
    document.body.append(this.root);
    window.addEventListener("hashchange", () => {
      if (location.hash.startsWith("#stage=")) this.openLink();
    });
  }

  hide() {
    clearInterval(this.timer);
    this.root.replaceChildren();
    this.root.hidden = true;
    this.active = false;
  }

  menu() {
    this.hide();
    this.root.hidden = false;
    this.root.className = "launcher";
    this.root.append(button("チャレンジ", () => this.hub()));
  }

  private screen(title: string) {
    this.hide();
    this.active = true;
    this.root.hidden = false;
    this.root.className = "screen";
    const panel = element("article");
    panel.append(element("h2",title));
    this.root.append(panel);
    return panel;
  }

  hub() {
    const panel = this.screen("チャレンジ");
    const list = element("div");
    list.className = "modes";
    list.append(button("テーマ", this.openThemes));
    for (const mode of [daily,endless,chaos]) list.append(button(mode, () => this.play(mode)));
    list.append(button("ステージ作成", () => this.editor()), button("ランキング", () => this.ranks(endless)));
    if (unlocked()) list.append(button(secret, () => this.play(secret)));
    const event = button(curse, () => this.play(curse));
    const refresh = () => {
      event.disabled = !midnight();
      event.textContent = event.disabled ? "深夜限定　0:00〜0:59 JST" : curse;
    };
    refresh();
    this.timer = window.setInterval(refresh,1000);
    list.append(event);
    panel.append(list,button("タイトルへ",this.home));
  }

  secret() {
    this.hide();
    this.root.hidden = false;
    this.root.className = "launcher";
    this.root.append(button("幻のレベル12へ", () => this.play(secret)));
  }

  beginTheme(name: string) {
    this.theme = name;
    this.started = performance.now();
  }

  finishTheme() {
    this.result(this.theme, Math.round(performance.now()-this.started), "全10ステージクリア！");
  }

  openLink() {
    if (!location.hash.startsWith("#stage=")) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const stage = {normal: params.get("stage") || "", odd: params.get("odd") || "",
      size: Number(params.get("size")), seconds: Number(params.get("seconds"))};
    this.home();
    const panel = this.screen("届いた挑戦状");
    if (valid(stage)) {
      panel.append(element("p",stage.size+" × "+stage.size+"　"+stage.seconds+"秒"),
        button("挑戦する", () => this.play(custom,stage)));
    } else panel.append(element("p","ステージの設定が正しくありません"));
    panel.append(button("タイトルへ",this.home));
  }

  private editor() {
    const panel = this.screen("ステージ作成");
    const fields = ["並べる漢字","探す漢字","一辺のマス数（2〜12）","制限時間（3〜180秒）"].map((title,i) => {
      const label = element("label",title);
      const field = element("input");
      field.type = i < 2 ? "text" : "number";
      field.value = ["土","士","6","15"][i];
      label.append(field);
      panel.append(label);
      return field;
    });
    const info = element("p");
    const run = (share: boolean) => {
      const [normal,odd,size,seconds] = fields.map(f=>f.value.trim());
      const stage = {normal,odd,size:+size,seconds:+seconds};
      if (!valid(stage)) {
        info.textContent = "異なる漢字を1文字ずつ、数値は範囲内の整数で入力してください";
        return;
      }
      if (!share) return this.play(custom,stage);
      const url = new URL(location.href);
      url.hash = new URLSearchParams({stage:normal,odd,size,seconds}).toString();
      this.share(url.href,info);
    };
    panel.append(button("試す",()=>run(false)),button("挑戦状を共有",()=>run(true)),info,button("戻る",()=>this.hub()));
  }

  private async share(text: string, info: HTMLElement) {
    try {
      if (navigator.share) await navigator.share({text});
      else {
        await navigator.clipboard.writeText(text);
        info.textContent = "コピーしました";
      }
    } catch {
      info.textContent = text;
    }
  }

  private play(mode: string, stage?: Stage) {
    if (mode === curse && !midnight() || mode === secret && !unlocked()) return this.hub();
    const day = dateJP().slice(0,10);
    let seed = Number(day.replace(/-/g,""));
    const random = () => mode === daily
      ? (seed = seed * 16807 % 2147483647) / 2147483647 : Math.random();
    const pool = this.themes.flatMap(t=>t.pairs);
    const panel = this.screen(mode);
    const status = element("strong");
    const prompt = element("p");
    const grid = element("div");
    grid.className = "board";
    panel.append(status,prompt,grid,button("やめる",()=>this.hub()));
    const start = performance.now();
    let deadline = start + (stage?.seconds ?? (mode === secret ? 12 : mode === curse ? 35 : 60))*1000;
    let score = 0;
    const marks: string[] = [];
    let target = 0;
    let effect = 0;
    let nextMove = 0;
    let pair: Pair;
    const finish = (won: boolean) => {
      let note = won ? "クリア！" : "ゲームオーバー";
      if (mode === curse && won) {
        localStorage.setItem("achievement.midnight","true");
        note += "　実績「真夜中の生還者」";
      }
      if (mode === daily) note = day+"　"+score+"/10問\n"+marks.join("");
      this.result(mode,mode === endless ? score : Math.round(performance.now()-start),note,stage);
    };
    const draw = () => {
      const size = stage?.size ?? (mode === secret ? 18 : Math.min(12,4+Math.floor(marks.length/2)));
      pair = stage ?? (mode === secret ? {normal:"徴",odd:"微"} :
        pool.splice(Math.floor(random()*pool.length),1)[0]);
      if (!pool.length) pool.push(...this.themes.flatMap(t=>t.pairs));
      target = Math.floor(random()*size*size);
      effect = mode === chaos ? marks.length%5+1 : 0;
      nextMove = performance.now()+1200;
      prompt.textContent = "「"+pair.odd+"」を探せ";
      grid.dataset.effect = mode === curse ? "curse" : String(effect);
      grid.style.setProperty("--n",String(size));
      grid.replaceChildren();
      for (let i=0;i<size*size;i++) {
        const cell = button(i === target ? pair.odd : pair.normal,()=>{
          if (performance.now() >= deadline) return finish(false);
          const hit = i === target;
          marks.push(hit ? "🟩" : "🟥");
          if (hit) score++;
          if (mode === endless) {
            deadline += hit ? 3000 : -5000;
            if (deadline <= performance.now()) return finish(false);
          } else if (mode !== daily && !hit) return finish(false);
          if (stage || mode === secret || mode !== endless && marks.length === 10) return finish(true);
          draw();
        });
        grid.append(cell);
      }
      if (effect === 4) for (let i=0;i<7;i++) {
        const img = element("img");
        img.src = "./assets/jamamono.png";
        img.style.top = i*12+"%";
        img.style.animationDelay = -i*0.87+"s";
        grid.append(img);
      }
    };
    draw();
    this.timer = window.setInterval(()=>{
      const now = performance.now();
      if (now >= deadline) return finish(false);
      status.textContent = (mode === endless ? score+"問正解" : stage || mode === secret ? "" : (marks.length+1)+" / 10")
        +"　残り "+Math.ceil((deadline-now)/1000)+"秒";
      if (now < nextMove) return;
      nextMove = now+1200;
      if (effect === 1) {
        grid.children[target].textContent = pair.normal;
        target = (target+1+Math.floor(random()*(grid.children.length-1)))%grid.children.length;
        grid.children[target].textContent = pair.odd;
      }
      if (effect === 5) {
        pair = pool[Math.floor(random()*pool.length)];
        prompt.textContent = "「"+pair.odd+"」を探せ";
        Array.from(grid.children).forEach((c,i)=>c.textContent=i===target?pair.odd:pair.normal);
      }
    },50);
  }

  private format(mode:string,value:number) {
    return mode === endless ? value+"問" : (value/1000).toFixed(2)+"秒";
  }

  private result(mode:string,value:number,note:string,stage?:Stage) {
    const panel = this.screen(mode);
    const summary = note+"\n"+this.format(mode,value);
    const info = element("p");
    panel.append(element("p",summary),button("結果を共有",()=>this.share("漢字を見つけろ！ "+mode+"\n"+summary,info)),info);
    if (mode === endless || this.themes.some(t=>t.name===mode)) {
      const name = element("input");
      name.placeholder = "ニックネーム";
      name.maxLength = 12;
      const submit = button("ランキングに登録",async()=>{
        if (!name.value.trim()) { info.textContent="名前を入力してください"; return; }
        submit.disabled = true;
        try {
          const response = await fetch(ranksUrl,{method:"POST",headers:{...rankHeaders,"Content-Type":"application/json"},
            body:JSON.stringify({mode,value,name:name.value.trim()})});
          if (!response.ok) throw Error();
          const {rank} = await response.json();
          if (panel.isConnected) this.ranks(mode,rank);
        } catch {
          info.textContent="登録できませんでした";
          submit.disabled=false;
        }
      });
      panel.append(name,submit);
    }
    if (!this.themes.some(t=>t.name===mode)) panel.append(button("もう一度",()=>this.play(mode,stage)));
    panel.append(button("チャレンジへ",()=>this.hub()),button("タイトルへ",this.home));
  }

  private async ranks(mode:string, rank?:number) {
    const panel = this.screen("ランキング");
    const select = element("select");
    for (const name of [endless,...this.themes.map(t=>t.name)]) select.append(element("option",name));
    select.value=mode;
    select.onchange=()=>this.ranks(select.value);
    const list = element("ol");
    panel.append(select,element("strong",rank ? "今回の順位　"+rank+"位" : "上位10件"),list,button("戻る",()=>this.hub()));
    try {
      const response = await fetch(ranksUrl+"?mode="+encodeURIComponent(mode), {headers:rankHeaders,cache:"no-store"});
      if (!response.ok) throw Error();
      const data = await response.json();
      for (const row of data) list.append(element("li",row.name+"　"+this.format(mode,row.value)));
      if (!data.length) list.textContent="まだ記録がありません";
    } catch {list.textContent="ランキングに接続できません";}
  }
}
