
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { BookOpen, Feather, LogOut, Plus, Search, Shell, ArrowLeft, ImagePlus, Music2, MapPin, CalendarDays, Trash2, Heart, Dumbbell, Footprints, Waves, NotebookPen, Sprout, Clock3, Trophy, ListMusic, ChevronLeft, ChevronRight, Orbit, Sparkles, Pencil, X, Star, BookMarked } from 'lucide-react';
import TermoGame from './TermoGame';
import UmaPalavraUmaMusica from './UmaPalavraUmaMusica';
import Top3Game from './Top3Game';
import BIBLE_PLAN from './biblePlan';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const initialLetters = [
  { number: 1, date: '2026-12-27', title: 'O dia em que aceitei o nosso fim', body: `Oi, Mari. Hoje eu não quero escrever para pedir que você volte. Não quero escrever para tentar convencê-la de que mudei, nem para encontrar uma maneira de chegar novamente até você.\nHoje escrevo porque preciso encontrar um lugar para colocar tudo aquilo que ainda existe dentro de mim.\nHoje está sendo um dia difícil, eu definitivamente estou decidido a deixar você ir, a libertar você do meu amor que tanto machucou seu coração. A partir de hoje em diante, eu te escreverei todos os dias, sempre quero mandar mensagem e falar um coisa ou outra, então farei isso nessas cartas. Hoje você postou a foto da unha com nossa música no status do WhatsApp, eu acredito que deva ter sido só compartilhado somente comigo e eu pensei que de duas uma: ou você simplesmente queria me mostrar (que ficou incrível) ou poderia ser uma abertura pra gente se falar. Mas depois que eu prontamente respondi tomei consciência que realmente você só queria que eu visse, e obrigado por compartilhar, você sabe que não teria como ou ver de uma outra forma. Enfim, é isso meu amor, essa é a primeira de incontáveis cartas que irei te escrever, pode ser que um dia você chegue a ver alguma ou talvez nunca nem saiba da existência de nenhuma delas, mas ainda sim escreverei. Te amo demais e espero que um dia compreenda que você salvou minha vida, mesmo tendo que ir embora pra isso. Até amanhã, amor.` },
  { number: 2, date: '2026-12-28', title: 'Entre a saudade e a realidade', body: `Oi, Mari. Mais uma vez venho escrever pra você e sobre você. Sei que você ta viajando e te segui hoje no tiktok pra acompanhar tudo, eu sei que isso vai me machucar mas eu preciso hoje de qualquer migalha sua, o que é muito irônico porquê sempre me deu tudo em abundância e eu nunca fui capaz de realmente da valor ou reconhecer, enfim, faz parte da vida. Estamos a poucos dias da virada, e só Deus sabe a vontade de passar essa virada ao seu lado, mas fico feliz pq sei que passará bem e como você gosta, viajando e tendo novas experiências. Conversava com Yaskara e cai na real, um choque de realidade em mim, você já tem a vida toda definida e arquitetada e eu hoje já não tenho mais nada, então antes de eu querer ter você comigo, eu preciso organizar minha vida, pra que se um dia você voltar, eu conseguir ser aquilo que você merece e conseguir proporcionar momentos como o que você deve está tendo hoje. Enfim, Maricota, eu te amo demais. Até amanhã, amor` }
];

const blankMemory = { title: '', date: new Date().toISOString().slice(0,10), place: '', music: '', description: '' };
const today = () => new Date().toISOString().slice(0,10);
const blankEntry = { kind: 'workout', title: '', date: today(), body: '', activity: 'academia', duration: '', distance: '', metric: '', song: '', artist: '', spotify_url: '', place: '' };

function formatDate(date) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}

function nextNumber(letters) {
  return letters.reduce((m, l) => Math.max(m, l.number || 0), 0) + 1;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [letters, setLetters] = useState([]);
  const [memories, setMemories] = useState([]);
  const [entries, setEntries] = useState([]);
  const [bibleProgress, setBibleProgress] = useState([]);
  const [trashItems, setTrashItems] = useState([]);
  const [view, setView] = useState('home');
  const [section, setSection] = useState('letters');
  const [selectedGame, setSelectedGame] = useState(null);
  const [heroPhotoIndex, setHeroPhotoIndex] = useState(0);
  const [entryDraft, setEntryDraft] = useState(blankEntry);
  const [calendarMonth, setCalendarMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const [selected, setSelected] = useState(null);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [stickers, setStickers] = useState([]);
  const [planets, setPlanets] = useState([]);
  const [planetDraft, setPlanetDraft] = useState({name:'',description:'',color:'violet',symbol:'✦'});
  const [editingPlanet,setEditingPlanet]=useState(null);
  const [selectedPlanet,setSelectedPlanet]=useState(null);
  const [planetMemories,setPlanetMemories]=useState([]);
  const [allPlanetMemories,setAllPlanetMemories]=useState([]);
  const [planetMemoryDraft,setPlanetMemoryDraft]=useState({title:'',date:today(),description:'',kind:'fragment'});
  const [planetMemoryImage,setPlanetMemoryImage]=useState(null);
  const [planetMemoryVideo,setPlanetMemoryVideo]=useState(null);
  const [editingPlanetMemory,setEditingPlanetMemory]=useState(null);
  const [universeEntering,setUniverseEntering]=useState(false);
  const [stickerDraft, setStickerDraft] = useState({title:'',caption:'',category:'Outras pequenas coisas',color:'pink'});
  const [stickerFile,setStickerFile]=useState(null);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);

  const [draft, setDraft] = useState({ title: '', body: '', date: new Date().toISOString().slice(0,10), unlockDate: '' });
  const [memoryDraft, setMemoryDraft] = useState(blankMemory);
  const [editingMemory,setEditingMemory]=useState(null);
  const [memoryFile, setMemoryFile] = useState(null);
  const [memoryVideoFile, setMemoryVideoFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setAuthMessage('Não foi possível verificar sua sessão. Atualize a página e tente novamente.');
      setSession(data?.session ?? null);
      setAuthReady(true);
    }).catch(() => {
      setAuthMessage('Não foi possível verificar sua sessão. Confira sua conexão e tente novamente.');
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setAuthMessage('');
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadLetters();
      loadMemories();
      loadEntries();
      loadStickers();
      loadPlanets();
      loadAllPlanetMemories();
      loadBibleProgress();
    }
  }, [session]);

  async function loadLetters() {
    const { data, error } = await supabase.from('letters').select('*').is('deleted_at', null).order('number', { ascending: false });
    if (error) setAuthMessage(error.message);
    else setLetters(data || []);
  }

  async function loadMemories() {
    const { data, error } = await supabase.from('memories').select('*').is('deleted_at', null).order('memory_date', { ascending: false });

    if (error) {
      setAuthMessage(error.message.includes('memories') ? 'A área de memórias precisa ser ativada no Supabase. Consulte o arquivo INSTRUCOES_MEMORIAS.txt dentro do pacote.' : error.message);
      return;
    }

    const rows = await Promise.all((data || []).map(async m => {
      const imageResult = m.image_path
        ? await supabase.storage.from('memorias').createSignedUrl(m.image_path, 3600)
        : { data: null };
      const videoResult = m.video_path
        ? await supabase.storage.from('memorias').createSignedUrl(m.video_path, 3600)
        : { data: null };
      return { ...m, image_url: imageResult.data?.signedUrl || null, video_url: videoResult.data?.signedUrl || null };
    }));

    setMemories(rows);
  }

  async function loadBibleProgress() {
    const { data, error } = await supabase.from('bible_reading_progress').select('*').order('day_number', { ascending: true });
    if (error) { if (!error.message.toLowerCase().includes('bible_reading_progress')) setAuthMessage(error.message); return; }
    setBibleProgress(data || []);
  }

  async function toggleBibleReading(dayNumber, reader, checked) {
    const current = bibleProgress.find(item => item.day_number === dayNumber);
    const payload = {
      user_id: session.user.id,
      day_number: dayNumber,
      joao_read: reader === 'joao' ? checked : Boolean(current?.joao_read),
      mari_read: reader === 'mari' ? checked : Boolean(current?.mari_read)
    };
    const { data, error } = await supabase.from('bible_reading_progress').upsert(payload, { onConflict: 'user_id,day_number' }).select().single();
    if (error) { alert(`Não foi possível salvar a leitura: ${error.message}`); return; }
    setBibleProgress(old => [...old.filter(item => item.day_number !== dayNumber), data].sort((a,b) => a.day_number-b.day_number));
  }

  async function loadEntries() {
    const { data, error } = await supabase.from('personal_entries').select('*').is('deleted_at', null).order('entry_date', { ascending: false });
    if (error) {
      if (!error.message.toLowerCase().includes('personal_entries')) setAuthMessage(error.message);
      return;
    }
    setEntries(data || []);
  }

  function startEntry(kind) {
    setEntryDraft({ ...blankEntry, kind, date: today(), activity: 'academia' });
    setView('entry-new');
  }

  function editEntry(item) {
    setEditingEntry(item);
    setEntryDraft({
      kind:item.kind,
      title:item.title||'',
      date:item.entry_date||today(),
      body:item.body||'',
      activity:item.activity||'academia',
      duration:item.duration_minutes??'',
      distance:item.distance_km??'',
      metric:item.metric||'',
      song:item.song||'',
      artist:item.artist||'',
      spotify_url:item.spotify_url||'',
      place:item.place||''
    });
    setView('entry-new');
  }

  async function saveEntry(e) {
    e.preventDefault();
    setBusy(true);

    try {
      const payload = {
        user_id: session.user.id,
        kind: entryDraft.kind,
        title: entryDraft.title.trim(),
        entry_date: entryDraft.date,
        body: entryDraft.body.trim() || null,
        activity: entryDraft.kind === 'workout' ? entryDraft.activity : null,
        duration_minutes: entryDraft.duration ? Number(entryDraft.duration) : null,
        distance_km: entryDraft.distance ? Number(entryDraft.distance) : null,
        metric: entryDraft.metric.trim() || null,
        song: entryDraft.kind === 'music' ? entryDraft.song.trim() || null : null,
        artist: entryDraft.kind === 'music' ? entryDraft.artist.trim() || null : null,
        spotify_url: entryDraft.kind === 'music' ? entryDraft.spotify_url.trim() || null : null,
        place: entryDraft.place.trim() || null
      };

      const result = editingEntry
        ? await supabase.from('personal_entries').update(payload).eq('id', editingEntry.id)
        : await supabase.from('personal_entries').insert(payload);

      if (result.error) throw result.error;

      await loadEntries();
      setEditingEntry(null);
      setView('archive');
      setSection(entryDraft.kind === 'diary' ? 'diary' : entryDraft.kind === 'music' ? 'music' : 'journey');
    } catch (err) {
      alert(`Não foi possível salvar: ${err.message}\n\nConfira se executou o arquivo supabase/novas_areas.sql no Supabase.`);
    } finally {
      setBusy(false);
    }
  }

  async function deleteEntry(entry) {
    if (!window.confirm('Mover este registro para a Lixeira? Você poderá restaurá-lo depois.')) return;
    const { error } = await supabase.from('personal_entries').update({ deleted_at: new Date().toISOString() }).eq('id', entry.id);
    if (error) alert(`Não foi possível mover para a Lixeira: ${error.message}`);
    else {
      await loadEntries();
      await loadTrash();
    }
  }

  const [editingSticker,setEditingSticker]=useState(null);
  const stickerBoardRef=useRef(null);
  const stickerDragRef=useRef(null);
  const [draggingSticker,setDraggingSticker]=useState(null);

  async function loadPlanets() {
    const {data,error}=await supabase.from('universe_planets').select('*').is('deleted_at',null).order('created_at',{ascending:true});
    if(error){
      if(!error.message.toLowerCase().includes('universe_planets')) setAuthMessage(error.message);
      return;
    }
    setPlanets(data||[]);
  }


  async function loadAllPlanetMemories() {
    const {data,error}=await supabase.from('universe_memories').select('*').is('deleted_at',null).order('memory_date',{ascending:false});
    if(error) return;
    const rows=await Promise.all((data||[]).map(async item=>{
      const imageResult=item.image_path?await supabase.storage.from('universe-memories').createSignedUrl(item.image_path,3600):{data:null};
      const videoResult=item.video_path?await supabase.storage.from('universe-memories').createSignedUrl(item.video_path,3600):{data:null};
      return {...item,image_url:imageResult.data?.signedUrl||null,video_url:videoResult.data?.signedUrl||null};
    }));
    setAllPlanetMemories(rows);
  }

  async function loadPlanetMemories(planetId) {
    const {data,error}=await supabase.from('universe_memories').select('*').eq('planet_id',planetId).is('deleted_at',null).order('memory_date',{ascending:false});
    if(error) throw error;
    const rows=await Promise.all((data||[]).map(async item=>{
      const imageResult=item.image_path?await supabase.storage.from('universe-memories').createSignedUrl(item.image_path,3600):{data:null};
      const videoResult=item.video_path?await supabase.storage.from('universe-memories').createSignedUrl(item.video_path,3600):{data:null};
      return {...item,image_url:imageResult.data?.signedUrl||null,video_url:videoResult.data?.signedUrl||null};
    }));
    setPlanetMemories(rows);
  }

  async function openPlanet(planet) {
    setSelectedPlanet(planet);
    setPlanetMemories([]);
    setView('planet-detail');
    try { await loadPlanetMemories(planet.id); }
    catch(err) { alert(`Não foi possível abrir as lembranças deste planeta: ${err.message}`); }
  }

  function startPlanetMemory(planet=selectedPlanet) {
    setEditingPlanetMemory(null);
    setPlanetMemoryDraft({title:'',date:today(),description:'',kind:'fragment'});
    setPlanetMemoryImage(null);
    setPlanetMemoryVideo(null);
    setSelectedPlanet(planet);
    setView('planet-memory-new');
  }

  function editPlanetMemory(item) {
    setEditingPlanetMemory(item);
    setPlanetMemoryDraft({title:item.title||'',date:item.memory_date||today(),description:item.description||'',kind:item.kind||'fragment'});
    setPlanetMemoryImage(null);
    setPlanetMemoryVideo(null);
    setView('planet-memory-new');
  }

  async function savePlanetMemory(e) {
    e.preventDefault();
    if(!selectedPlanet) return;
    setBusy(true);
    const uploaded=[];
    try {
      let image_path=editingPlanetMemory?.image_path||null;
      let video_path=editingPlanetMemory?.video_path||null;
      if(planetMemoryImage) {
        const ext=planetMemoryImage.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
        image_path=`${session.user.id}/${selectedPlanet.id}/${crypto.randomUUID()}.${ext}`;
        const {error}=await supabase.storage.from('universe-memories').upload(image_path,planetMemoryImage,{upsert:false,contentType:planetMemoryImage.type});
        if(error) throw error;
        uploaded.push(image_path);
      }
      if(planetMemoryVideo) {
        if(!planetMemoryVideo.type.startsWith('video/')) throw new Error('Escolha um vídeo válido.');
        if(planetMemoryVideo.size>150*1024*1024) throw new Error('O vídeo deve ter no máximo 150 MB.');
        const ext=planetMemoryVideo.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4';
        video_path=`${session.user.id}/${selectedPlanet.id}/${crypto.randomUUID()}.${ext}`;
        const {error}=await supabase.storage.from('universe-memories').upload(video_path,planetMemoryVideo,{upsert:false,contentType:planetMemoryVideo.type});
        if(error) throw error;
        uploaded.push(video_path);
      }
      const payload={user_id:session.user.id,planet_id:selectedPlanet.id,title:planetMemoryDraft.title.trim(),memory_date:planetMemoryDraft.date,description:planetMemoryDraft.description.trim()||null,kind:planetMemoryDraft.kind,image_path,video_path};
      const result=editingPlanetMemory
        ? await supabase.from('universe_memories').update(payload).eq('id',editingPlanetMemory.id)
        : await supabase.from('universe_memories').insert(payload);
      if(result.error) throw result.error;
      await loadPlanetMemories(selectedPlanet.id);
      await loadAllPlanetMemories();
      setView('planet-detail');
      setEditingPlanetMemory(null);
      setPlanetMemoryImage(null);
      setPlanetMemoryVideo(null);
    } catch(err) {
      if(uploaded.length) await supabase.storage.from('universe-memories').remove(uploaded);
      alert(`Não foi possível guardar a lembrança: ${err.message}`);
    } finally { setBusy(false); }
  }

  async function deletePlanetMemory(item) {
    if(!window.confirm(`Mover “${item.title}” para a Lixeira?`)) return;
    const {error}=await supabase.from('universe_memories').update({deleted_at:new Date().toISOString()}).eq('id',item.id);
    if(error) alert(`Não foi possível excluir: ${error.message}`);
    else { await loadPlanetMemories(selectedPlanet.id); await loadAllPlanetMemories(); }
  }

  async function savePlanet(e){
    e.preventDefault();
    if(!planetDraft.name.trim())return;
    setBusy(true);
    try{
      const payload={user_id:session.user.id,name:planetDraft.name.trim(),description:planetDraft.description.trim()||null,color:planetDraft.color,symbol:planetDraft.symbol};
      const result=editingPlanet
        ? await supabase.from('universe_planets').update(payload).eq('id',editingPlanet.id)
        : await supabase.from('universe_planets').insert(payload);
      if(result.error)throw result.error;
      await loadPlanets();
      setEditingPlanet(null);
      setPlanetDraft({name:'',description:'',color:'violet',symbol:'✦'});
      setView('archive');
      setSection('universe');
    }catch(err){
      alert(`Não foi possível salvar o planeta: ${err.message}`);
    }finally{setBusy(false);}
  }

  function editPlanet(planet){
    setEditingPlanet(planet);
    setPlanetDraft({name:planet.name||'',description:planet.description||'',color:planet.color||'violet',symbol:planet.symbol||'✦'});
    setView('planet-new');
  }

  async function deletePlanet(planet){
    if(!window.confirm(`Mover o planeta “${planet.name}” para a Lixeira?`))return;
    const {error}=await supabase.from('universe_planets').update({deleted_at:new Date().toISOString()}).eq('id',planet.id);
    if(error)alert(`Não foi possível excluir: ${error.message}`);
    else await loadPlanets();
  }

  async function loadStickers() {
    const {data,error}=await supabase.from('stickers').select('*').is('deleted_at', null).order('created_at',{ascending:false});
    if(error){
      if(!error.message.toLowerCase().includes('stickers')) setAuthMessage(error.message);
      return;
    }

    const rows=await Promise.all((data||[]).map(async s=>{
      if(!s.image_path)return {...s,image_url:null};
      const {data:signed}=await supabase.storage.from('pequenas-coisas').createSignedUrl(s.image_path,3600);
      return {...s,image_url:signed?.signedUrl||null};
    }));

    setStickers(rows);
  }

  async function saveSticker(e){
    e.preventDefault();
    setBusy(true);

    try{
      let image_path=editingSticker?.image_path||null;

      if(stickerFile){
        const ext=stickerFile.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
        image_path=`${session.user.id}/${crypto.randomUUID()}.${ext}`;
        const {error:upErr}=await supabase.storage.from('pequenas-coisas').upload(image_path,stickerFile,{upsert:false,contentType:stickerFile.type});
        if(upErr)throw upErr;
      }

      const stickerIndex=stickers.length;
      const payload={
        user_id:session.user.id,
        title:stickerDraft.title.trim(),
        caption:stickerDraft.caption.trim()||null,
        category:stickerDraft.category,
        color:stickerDraft.color,
        image_path,
        position_x:editingSticker?.position_x??(4+(stickerIndex%3)*31),
        position_y:editingSticker?.position_y??(5+Math.floor(stickerIndex/3)*25)
      };

      const result=editingSticker
        ?await supabase.from('stickers').update(payload).eq('id',editingSticker.id)
        :await supabase.from('stickers').insert(payload);

      if(result.error){
        if(stickerFile&&image_path)await supabase.storage.from('pequenas-coisas').remove([image_path]);
        throw result.error;
      }

      await loadStickers();
      setEditingSticker(null);
      setStickerDraft({title:'',caption:'',category:'Outras pequenas coisas',color:'pink'});
      setStickerFile(null);
      setView('archive');
      setSection('stickers');
    }catch(err){
      alert(`Não foi possível salvar o adesivo: ${err.message}`);
    }finally{
      setBusy(false);
    }
  }

  async function deleteSticker(item){
    if(!window.confirm('Mover este adesivo para a Lixeira? A imagem será preservada.'))return;

    try{
      const {error}=await supabase.from('stickers').update({deleted_at:new Date().toISOString()}).eq('id',item.id);
      if(error)throw error;
      await loadStickers();
      await loadTrash();
    }catch(err){
      alert(err.message);
    }
  }

  function editSticker(item){
    setEditingSticker(item);
    setStickerDraft({title:item.title||'',caption:item.caption||'',category:item.category||'Outras pequenas coisas',color:item.color||'pink'});
    setStickerFile(null);
    setView('sticker-new');
  }

  function startStickerDrag(e,item){
    if(e.target.closest('button'))return;
    const board=stickerBoardRef.current;
    if(!board)return;
    const card=e.currentTarget;
    const rect=card.getBoundingClientRect();
    stickerDragRef.current={id:item.id,offsetX:e.clientX-rect.left,offsetY:e.clientY-rect.top};
    card.setPointerCapture(e.pointerId);
    setDraggingSticker(item.id);
    e.preventDefault();
  }

  function moveStickerDrag(e){
    if(!stickerDragRef.current||!stickerBoardRef.current)return;
    const board=stickerBoardRef.current;
    const rect=board.getBoundingClientRect();
    const {id,offsetX,offsetY}=stickerDragRef.current;
    const card=e.currentTarget;
    const maxX=Math.max(0,100-(card.offsetWidth/rect.width)*100);
    const maxY=Math.max(0,100-(card.offsetHeight/rect.height)*100);
    const x=Math.max(0,Math.min(maxX,((e.clientX-rect.left-offsetX)/rect.width)*100));
    const y=Math.max(0,Math.min(maxY,((e.clientY-rect.top-offsetY)/rect.height)*100));
    stickerDragRef.current={...stickerDragRef.current,x,y};
    setStickers(old=>old.map(item=>item.id===id?{...item,position_x:x,position_y:y}:item));
  }

  async function finishStickerDrag(){
    const drag=stickerDragRef.current;
    if(!drag)return;
    stickerDragRef.current=null;
    setDraggingSticker(null);
    const item=stickers.find(x=>x.id===drag.id);
    if(!item)return;
    const {error}=await supabase.from('stickers').update({position_x:drag.x??item.position_x,position_y:drag.y??item.position_y}).eq('id',item.id);
    if(error){
      alert(`Não foi possível guardar a posição: ${error.message}`);
      loadStickers();
    }
  }

  async function authenticate(e) {
    e.preventDefault();
    setBusy(true);
    setAuthMessage('');

    try {
      const result = authMode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

      if (result.error) throw result.error;

      if (authMode === 'signup' && !result.data.session) {
        setAuthMessage('Confira seu e-mail para confirmar o cadastro. Depois, volte para entrar.');
      }
    } catch (err) {
      setAuthMessage(err.message || 'Não foi possível autenticar.');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!email) {
      setAuthMessage('Informe seu e-mail primeiro.');
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });
    setAuthMessage(error ? error.message : 'Se o endereço estiver cadastrado, você receberá um link para redefinir a senha. Abra o link neste mesmo navegador.');
  }

  async function saveNewPassword(e) {
    e.preventDefault();
    setAuthMessage('');
    if (newPassword.length < 8) {
      setAuthMessage('Escolha uma senha com pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthMessage('As senhas não coincidem. Confira os dois campos.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setRecoveryMode(false);
      setAuthMessage('Senha alterada com sucesso. Sua conta está protegida com a nova senha.');
    } catch (err) {
      setAuthMessage(err.message || 'Não foi possível atualizar a senha.');
    } finally {
      setBusy(false);
    }
  }

  async function importInitialLetters() {
    if (!window.confirm('Importar as duas cartas iniciais para sua conta?')) return;
    setBusy(true);

    try {
      const rows = initialLetters.map(l => ({
        user_id: session.user.id,
        number: l.number,
        date: l.date,
        title: l.title,
        body: l.body
      }));

      const { error } = await supabase.from('letters').upsert(rows, { onConflict: 'user_id,number' });
      if (error) throw error;
      await loadLetters();
    } catch (err) {
      alert(`Não foi possível importar: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function saveLetter(e) {
    e.preventDefault();
    setBusy(true);

    const payload = {
      user_id: session.user.id,
      title: draft.title.trim(),
      body: draft.body.trim(),
      date: draft.date,
      unlock_date: draft.unlockDate || null
    };

    try {
      if (editing && selected?.id) {
        const { error } = await supabase.from('letters').update(payload).eq('id', selected.id);
        if (error) throw error;
      } else {
        payload.number = nextNumber(letters);
        const { error } = await supabase.from('letters').insert(payload);
        if (error) throw error;
      }

      await loadLetters();
      setView('archive');
      setSelected(null);
      setEditing(false);
    } catch (err) {
      alert(`Não foi possível salvar: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  function startNew() {
    setDraft({ title: '', body: '', date: new Date().toISOString().slice(0,10), unlockDate: '' });
    setSelected(null);
    setEditing(false);
    setView('write');
  }

  function editLetter(letter) {
    setDraft({ title: letter.title, body: letter.body, date: letter.date, unlockDate: letter.unlock_date || '' });
    setSelected(letter);
    setEditing(true);
    setView('write');
  }


  async function saveMemory(e) {
    e.preventDefault();
    setBusy(true);

    try {
      let image_path = editingMemory?.image_path || null;
      let video_path = editingMemory?.video_path || null;
      const uploadedPaths = [];

      if (memoryFile) {
        const ext = memoryFile.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'') || 'jpg';
        image_path = `${session.user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from('memorias').upload(image_path, memoryFile, { upsert: false, contentType: memoryFile.type });
        if (uploadError) throw uploadError;
        uploadedPaths.push(image_path);
      }

      if (memoryVideoFile) {
        if (!memoryVideoFile.type.startsWith('video/')) throw new Error('Escolha um arquivo de vídeo válido.');
        if (memoryVideoFile.size > 100 * 1024 * 1024) throw new Error('O vídeo deve ter no máximo 100 MB.');
        const ext = memoryVideoFile.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'') || 'mp4';
        video_path = `${session.user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from('memorias').upload(video_path, memoryVideoFile, { upsert: false, contentType: memoryVideoFile.type });
        if (uploadError) throw uploadError;
        uploadedPaths.push(video_path);
      }

      const payload = {
        user_id: session.user.id,
        title: memoryDraft.title.trim(),
        memory_date: memoryDraft.date,
        place: memoryDraft.place.trim() || null,
        music: memoryDraft.music.trim() || null,
        description: memoryDraft.description.trim() || null,
        image_path,
        video_path
      };

      const result = editingMemory
        ? await supabase.from('memories').update(payload).eq('id', editingMemory.id)
        : await supabase.from('memories').insert(payload);

      const error = result.error;

      if (error) {
        if (uploadedPaths.length) await supabase.storage.from('memorias').remove(uploadedPaths);
        throw error;
      }

      await loadMemories();
      setMemoryDraft(blankMemory);
      setMemoryFile(null);
      setMemoryVideoFile(null);
      setEditingMemory(null);
      setView('archive');
      setSection('memories');
    } catch (err) {
      alert(`Não foi possível guardar a lembrança: ${err.message}\n\nConfira se executou o arquivo INSTRUCOES_MEMORIAS.txt no Supabase.`);
    } finally {
      setBusy(false);
    }
  }

  function editMemory(memory) {
    setEditingMemory(memory);
    setMemoryDraft({
      title:memory.title||'',
      date:memory.memory_date||today(),
      place:memory.place||'',
      music:memory.music||'',
      description:memory.description||''
    });
    setMemoryFile(null);
    setMemoryVideoFile(null);
    setView('memory-new');
  }

  async function deleteMemory(memory) {
    if (!window.confirm('Mover esta lembrança para a Lixeira? A fotografia será preservada.')) return;
    setBusy(true);

    try {
      const { error } = await supabase.from('memories').update({ deleted_at: new Date().toISOString() }).eq('id', memory.id);
      if (error) throw error;
      setSelectedMemory(null);
      setView('archive');
      setSection('memories');
      await loadMemories();
      await loadTrash();
    } catch (err) {
      alert(`Não foi possível mover para a Lixeira: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function deleteLetter(letter) {
    if (!window.confirm('Mover esta carta para a Lixeira? Você poderá restaurá-la depois.')) return;
    const { error } = await supabase.from('letters').update({ deleted_at: new Date().toISOString() }).eq('id', letter.id);
    if (error) alert(`Não foi possível mover a carta: ${error.message}`);
    else {
      setSelected(null);
      setView('archive');
      await loadLetters();
      await loadTrash();
    }
  }

  async function loadTrash() {
    const tables = [['letters','Carta'],['memories','Memória'],['personal_entries','Registro'],['stickers','Pequena coisa'],['universe_planets','Planeta'],['universe_memories','Lembrança de planeta']];

    const results = await Promise.all(tables.map(async ([table,label]) => {
      const { data, error } = await supabase.from(table).select('*').not('deleted_at','is',null).order('deleted_at',{ascending:false});
      if (error) throw error;
      return (data||[]).map(item => ({...item, trash_table:table, trash_label:label, trash_date:item.deleted_at}));
    }));

    setTrashItems(results.flat().sort((a,b)=>String(b.trash_date).localeCompare(String(a.trash_date))));
  }

  async function restoreTrashItem(item) {
    setBusy(true);

    try {
      const { error } = await supabase.from(item.trash_table).update({deleted_at:null}).eq('id',item.id);
      if(error) throw error;
      await Promise.all([loadLetters(),loadMemories(),loadEntries(),loadStickers(),loadPlanets(),loadAllPlanetMemories(),loadTrash()]);
    } catch(err) {
      alert(`Não foi possível restaurar: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function permanentlyDeleteTrashItem(item) {
    if(!window.confirm('Excluir definitivamente? Esta ação não poderá ser desfeita.')) return;
    setBusy(true);

    try {
      if(item.trash_table==='memories') {
        const paths = [item.image_path, item.video_path].filter(Boolean);
        if (paths.length) {
          const {error}=await supabase.storage.from('memorias').remove(paths);
          if(error) throw error;
        }
      }

      if(item.trash_table==='stickers' && item.image_path) {
        const {error}=await supabase.storage.from('pequenas-coisas').remove([item.image_path]);
        if(error) throw error;
      }

      if(item.trash_table==='universe_memories') {
        const paths = [item.image_path, item.video_path].filter(Boolean);
        if (paths.length) {
          const {error}=await supabase.storage.from('universe-memories').remove(paths);
          if(error) throw error;
        }
      }

      const {error}=await supabase.from(item.trash_table).delete().eq('id',item.id);
      if(error) throw error;
      await loadTrash();
    } catch(err) {
      alert(`Não foi possível excluir definitivamente: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  const filtered = useMemo(() => letters.filter(l => `${l.title} ${l.body}`.toLowerCase().includes(query.toLowerCase())), [letters, query]);

  function openSection(nextSection) {
    if (nextSection === 'universe') setUniverseEntering(true);
    setSection(nextSection);
    setView('archive');

    if (nextSection === 'games') {
      setSelectedGame(null);
    }

    if (nextSection === 'trash') {
      loadTrash().catch(err =>
        alert(`Não foi possível abrir a Lixeira: ${err.message}`)
      );
    }
  }

  const isLetterLocked = letter => Boolean(letter?.unlock_date && letter.unlock_date > today());
  const latestLetter = [...letters].filter(letter=>!isLetterLocked(letter)).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
  const latestMemory = memories[0];
  const latestEntry = [...entries].sort((a,b)=>String(b.entry_date).localeCompare(String(a.entry_date)))[0];
  const heroPhotos = memories.filter(m => m.image_url);
  const localDayNumber = Math.floor(new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()).getTime()/86400000);
  const collageStart = heroPhotos.length ? localDayNumber % heroPhotos.length : 0;
  const collageMemories = heroPhotos.length
    ? Array.from({length:Math.min(3,heroPhotos.length)},(_,i)=>heroPhotos[(collageStart+i)%heroPhotos.length])
    : [];
  const heroPhoto = heroPhotos.length ? heroPhotos[heroPhotoIndex % heroPhotos.length] : null;

  useEffect(() => {
    if (heroPhotos.length < 2) {
      setHeroPhotoIndex(0);
      return;
    }

    const interval = window.setInterval(() => {
      setHeroPhotoIndex(current => (current + 1) % heroPhotos.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [heroPhotos.length]);

  useEffect(() => {
    if (!universeEntering) return;
    const timer = window.setTimeout(() => setUniverseEntering(false), 2350);
    return () => window.clearTimeout(timer);
  }, [universeEntering]);

  if (!supabase) return <SetupScreen />;
  if (!authReady) return <div className="loading">Abrindo seu diário...</div>;

  if (recoveryMode) {
    return <main className="auth-shell">
      <div className="auth-card">
        <div className="brand-mark"><Shell size={25}/></div>
        <p className="eyebrow">ACESSO SEGURO</p>
        <h1>Nova senha</h1>
        <p className="muted center">Escolha uma nova senha para proteger seu diário.</p>
        <div className="auth-divider"></div>
        <form onSubmit={saveNewPassword}>
          <label>Nova senha</label>
          <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength="8" autoComplete="new-password" required placeholder="Mínimo de 8 caracteres"/>
          <label>Confirmar nova senha</label>
          <input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength="8" autoComplete="new-password" required placeholder="Digite novamente"/>
          <button className="primary full" disabled={busy}>{busy ? 'Salvando...' : 'Salvar nova senha'}</button>
        </form>
        {authMessage && <p className="notice">{authMessage}</p>}
      </div>
    </main>;
  }

  if (!session) {
    return <main className="auth-shell">
      <div className="auth-card">
        <div className="brand-mark"><Shell size={25}/></div>
        <p className="eyebrow">UM DIÁRIO PRIVADO</p>
        <h1>Cartas para Mariana</h1>
        <p className="muted center">Palavras que o silêncio não levou.</p>
        <div className="auth-divider"></div>
        <h2>{authMode === 'login' ? 'Bem-vindo de volta' : 'Criar sua conta'}</h2>
        <form onSubmit={authenticate}>
          <label>E-mail</label>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
          <label>Senha</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength="8" required placeholder="Mínimo de 8 caracteres"/>
          <button className="primary full" disabled={busy}>{busy ? 'Aguarde...' : authMode === 'login' ? 'Entrar no diário' : 'Criar conta'}</button>
        </form>
        {authMessage && <p className="notice">{authMessage}</p>}
        <button className="text-button" onClick={()=>{setAuthMode(authMode==='login'?'signup':'login');setAuthMessage('');}}>
          {authMode==='login'?'Ainda não tem conta? Criar cadastro':'Já tem uma conta? Entrar'}
        </button>
        {authMode==='login' && <button className="text-button" type="button" onClick={resetPassword}>Esqueci minha senha</button>}
        <p className="tiny center">Acesse com sua conta para consultar seu arquivo pessoal.</p>
      </div>
    </main>;
  }

  if (view === 'archive' && section === 'universe') {
    return <main className="app-shell universe-immersive-shell">
      <button className="universe-exit-button" onClick={() => { setUniverseEntering(false); setView('home'); }} aria-label="Sair do universo">
        <ArrowLeft size={17}/><span>Voltar</span>
      </button>
      <UniverseView
        planets={planets}
        onCreate={() => { setEditingPlanet(null); setPlanetDraft({name:'',description:'',color:'violet',symbol:'✦'}); setView('planet-new'); }}
        onEdit={editPlanet}
        onDelete={deletePlanet}
        onExplore={openPlanet}
      />
      {universeEntering && <div className="blackhole-entry" role="status" aria-label="Entrando no Nosso Universo Particular">
        <div className="blackhole-starfield"/>
        <div className="blackhole-vortex">
          <div className="blackhole-halo"/>
          <div className="blackhole-disk blackhole-disk-back"/>
          <div className="blackhole-shadow"/>
          <div className="blackhole-disk blackhole-disk-front"/>
          <div className="blackhole-lensing"/>
          <span className="blackhole-core-star">✦</span>
        </div>
        <p className="blackhole-caption">ATRAVESSANDO NOSSO UNIVERSO</p>
      </div>}
    </main>;
  }

  if (view === 'home') {
    return <main className="app-shell home-shell">
      <Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/>
      <section className="home-content">
        <div className="home-kicker">UM PEQUENO UNIVERSO <span>✦</span></div>
        <div className="home-hero">
          <div className="home-copy">
            <p className="eyebrow">CARTAS PARA MARIANA</p>
            <h1> tudo aquilo que merece <em>ficar.</em></h1>
            <p>Cartas, fotografias, músicas e pequenos pedaços de uma história, guardados com carinho.</p>
            <button className="primary" onClick={()=>openSection('letters')}><BookOpen size={16}/> Entrar no arquivo</button>
          </div>
          <div className="home-collage">
            {collageMemories.length ? collageMemories.map((m,i)=><div className={`home-polaroid polaroid-${i}`} key={m.id}><img src={m.image_url} alt={m.title} loading="eager" decoding="async" fetchPriority="high"/><span>{m.title}</span></div>) : <>
              <div className="home-polaroid polaroid-0 placeholder-polaroid"><div>✿</div><span>um detalhe especial</span></div>
              <div className="home-polaroid polaroid-1 placeholder-polaroid"><div>♡</div><span>uma lembrança</span></div>
              <div className="home-polaroid polaroid-2 placeholder-polaroid"><div>✦</div><span>um pequeno instante</span></div>
            </>}
          </div>
          <span className="home-flower flower-one">✿</span>
          <span className="home-flower flower-two">✧</span>
        </div>

        <DailyPearl
          items={[
            ...letters.filter(item=>!isLetterLocked(item)).map(item=>({id:`letter-${item.id||item.number}`,type:'letter',title:item.title,date:item.date,subtitle:'Uma carta do arquivo',item})),
            ...memories.map(item=>({id:`memory-${item.id}`,type:'memory',title:item.title,date:item.memory_date,subtitle:'Uma página do scrapbook',item})),
            ...entries.map(item=>({id:`entry-${item.id}`,type:item.kind==='music'?'music':'entry',title:item.kind==='music'?(item.song||item.title):item.title,date:item.entry_date,subtitle:item.kind==='music'?'Uma canção guardada':item.kind==='diary'?'Um pensamento do diário':'Um passo da sua jornada',item})),
            ...stickers.map(item=>({id:`sticker-${item.id}`,type:'sticker',title:item.title,date:item.created_at?.slice(0,10),subtitle:'Uma pequena coisa especial',item})),
            ...allPlanetMemories.map(item=>({id:`planet-${item.id}`,type:'planet',title:item.title,date:item.memory_date,subtitle:`Um fragmento de ${planets.find(p=>p.id===item.planet_id)?.name||'um planeta'}`,item,planet:planets.find(p=>p.id===item.planet_id)}))
          ]}
          onOpen={pearl=>{
            if(pearl.type==='letter'){setSelected(pearl.item);setView('read');}
            else if(pearl.type==='memory'){setSelectedMemory(pearl.item);setView('memory-read');}
            else if(pearl.type==='planet'&&pearl.planet){openPlanet(pearl.planet);}
            else if(pearl.type==='sticker'){openSection('stickers');}
            else {openSection(pearl.item.kind==='music'?'music':pearl.item.kind==='diary'?'diary':'journey');}
          }}
        />

        <div className="home-stats">
          <button onClick={()=>openSection('letters')}><Feather/><strong>{letters.length}</strong><span>cartas</span></button>
          <button onClick={()=>openSection('memories')}><ImagePlus/><strong>{memories.length}</strong><span>memórias</span></button>
          <button onClick={()=>openSection('music')}><Music2/><strong>{entries.filter(x=>x.kind==='music').length}</strong><span>músicas</span></button>
          <button onClick={()=>openSection('stickers')}><Heart/><strong>{stickers.length}</strong><span>pequenas coisas</span></button>
        </div>

        <section className="home-recent">
          <div className="home-section-title">
            <div><p className="eyebrow">RECENTEMENTE GUARDADO</p><h2>Pequenos fragmentos</h2></div>
            <span>✧</span>
          </div>

          <div className="home-recent-grid">
            {latestLetter ? <button className="home-recent-card" onClick={()=>{setSelected(latestLetter);setView('read')}}><Feather/><small>ÚLTIMA CARTA</small><strong>{latestLetter.title}</strong><span>{formatDate(latestLetter.date)}</span></button> : <button className="home-recent-card" onClick={()=>openSection('letters')}><Feather/><small>CARTAS</small><strong>Um espaço para palavras</strong><span>Visitar arquivo</span></button>}
            {latestMemory ? <button className="home-recent-card blush" onClick={()=>{setSelectedMemory(latestMemory);setView('memory-read')}}><Shell/><small>ÚLTIMA MEMÓRIA</small><strong>{latestMemory.title}</strong><span>{formatDate(latestMemory.memory_date)}</span></button> : <button className="home-recent-card blush" onClick={()=>openSection('memories')}><Shell/><small>SCRAPBOOK</small><strong>Uma lembrança por vez</strong><span>Visitar álbum</span></button>}
            {latestEntry ? <button className="home-recent-card sage" onClick={()=>openSection(latestEntry.kind==='music'?'music':latestEntry.kind==='diary'?'diary':'journey')}><Sprout/><small>ÚLTIMO REGISTRO</small><strong>{latestEntry.kind==='music'?(latestEntry.song||latestEntry.title):latestEntry.title}</strong><span>{formatDate(latestEntry.entry_date)}</span></button> : <button className="home-recent-card sage" onClick={()=>openSection('diary')}><NotebookPen/><small>DIÁRIO</small><strong>Um lugar para registrar o dia</strong><span>Visitar diário</span></button>}
          </div>
        </section>

        <section className="home-shortcuts">
          <p className="eyebrow">EXPLORE SEU ARQUIVO</p>
          <div>
            {[
              ['letters','Cartas',BookOpen],
              ['memories','Scrapbook',Heart],
              ['universe','Nosso Universo Particular',Orbit],
              ['diary','Diário',NotebookPen],
              ['journey','Jornada',Sprout],
              ['music','Músicas',ListMusic],
              ['calendar','Calendário',CalendarDays],
              ['stickers','Pequenas coisas',Shell],
              ['games','Jogos',Trophy],
              ['bible','Leitura bíblica',BookMarked]
            ].map(([key,label,Icon])=>(
              <button key={key} onClick={()=>openSection(key)}><Icon size={17}/>{label}<span>↗</span></button>
            ))}
          </div>
        </section>

        <p className="home-footer">um álbum de lembranças, no seu próprio tempo <span>♡</span></p>
      </section>
    </main>;
  }

  if (view === 'write') return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><section className="content narrow"><button className="back" onClick={()=>setView(selected?'read':'archive')}><ArrowLeft size={16}/> Voltar</button><p className="eyebrow">NOVO REGISTRO</p><h2>{editing?'Editar carta':'Uma nova carta'}</h2><form className="letter-form" onSubmit={saveLetter}><label>Data da carta</label><input type="date" value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})} required/><label>Data para abrir (opcional)</label><input type="date" min={today()} value={draft.unlockDate||''} onChange={e=>setDraft({...draft,unlockDate:e.target.value})}/><p className="muted">Se escolher uma data futura, a carta ficará guardada e só poderá ser aberta a partir desse dia.</p><label>Título</label><input value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} placeholder="O que marcou este dia?" required/><label>Sua carta</label><textarea value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})} rows="13" placeholder="Escreva para organizar seus pensamentos..." required/><button className="primary full" disabled={busy}>{busy?'Salvando...':'Salvar carta no diário'}</button></form></section></main>;

  if (view === 'memory-new') return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><section className="content narrow"><button className="back" onClick={()=>setView('archive')}><ArrowLeft size={16}/> Voltar ao scrapbook</button><p className="eyebrow">UMA PÁGINA DO ÁLBUM</p><h2>{editingMemory?'Editar lembrança':'Guardar uma lembrança'}</h2><p className="muted">Um detalhe, uma fotografia, uma música ou um lugar que merece ficar registrado.</p><form className="letter-form" onSubmit={saveMemory}><label>O que vamos guardar?</label><input value={memoryDraft.title} onChange={e=>setMemoryDraft({...memoryDraft,title:e.target.value})} placeholder="Um dia especial..." required/><label>Data</label><input type="date" value={memoryDraft.date} onChange={e=>setMemoryDraft({...memoryDraft,date:e.target.value})} required/><label>Fotografia (opcional)</label><label className="upload-field"><ImagePlus size={20}/><span>{memoryFile ? memoryFile.name : 'Escolher uma foto do celular'}</span><input type="file" accept="image/*" onChange={e=>setMemoryFile(e.target.files?.[0] || null)}/></label>{memoryFile && <button type="button" className="text-button" onClick={()=>setMemoryFile(null)}>Remover foto escolhida</button>}<label>Vídeo (opcional · até 100 MB)</label><label className="upload-field"><span>{memoryVideoFile ? memoryVideoFile.name : 'Escolher um vídeo do celular'}</span><input type="file" accept="video/*" onChange={e=>setMemoryVideoFile(e.target.files?.[0] || null)}/></label>{memoryVideoFile && <button type="button" className="text-button" onClick={()=>setMemoryVideoFile(null)}>Remover vídeo escolhido</button>}{editingMemory?.video_path && !memoryVideoFile && <p className="muted">Esta lembrança já possui um vídeo. Escolher outro adicionará um novo vídeo.</p>}<label>Lugar (opcional)</label><input value={memoryDraft.place} onChange={e=>setMemoryDraft({...memoryDraft,place:e.target.value})} placeholder="Onde foi?"/><label>Música (opcional)</label><input value={memoryDraft.music} onChange={e=>setMemoryDraft({...memoryDraft,music:e.target.value})} placeholder="Qual canção lembra esse momento?"/><label>Legenda ou história (opcional)</label><textarea value={memoryDraft.description} onChange={e=>setMemoryDraft({...memoryDraft,description:e.target.value})} rows="5" placeholder="Conte o que você gostaria de lembrar..."/><button className="primary full" disabled={busy}>{busy?'Salvando...':editingMemory?'Salvar alterações':'Guardar no scrapbook'}</button></form></section></main>;

  if (view === 'sticker-new') return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><section className="content narrow"><button className="back" onClick={()=>setView('archive')}><ArrowLeft size={16}/> Voltar ao mural</button><p className="eyebrow">PEQUENAS COISAS</p><h2>{editingSticker?'Editar adesivo':'Adicionar adesivo'}</h2><form className="letter-form" onSubmit={saveSticker}><label>Imagem ou fotografia (opcional)</label><label className="upload-field"><ImagePlus size={20}/><span>{stickerFile?stickerFile.name:'Escolher imagem do celular'}</span><input type="file" accept="image/*" onChange={e=>setStickerFile(e.target.files?.[0]||null)}/></label><label>Título</label><input value={stickerDraft.title} onChange={e=>setStickerDraft({...stickerDraft,title:e.target.value})} required placeholder="Barbie, Hogwarts, rosa..."/><label>Legenda (opcional)</label><textarea rows="3" value={stickerDraft.caption} onChange={e=>setStickerDraft({...stickerDraft,caption:e.target.value})} placeholder="Por que isso lembra ela?"/><label>Categoria</label><select value={stickerDraft.category} onChange={e=>setStickerDraft({...stickerDraft,category:e.target.value})}>{['Barbie e universo rosa','Harry Potter e magia','Gocase e acessórios','Cores, flores e estética','Filmes, séries e personagens','Outras pequenas coisas'].map(x=><option key={x}>{x}</option>)}</select><label>Cor do adesivo</label><select value={stickerDraft.color} onChange={e=>setStickerDraft({...stickerDraft,color:e.target.value})}><option value="pink">Rosa</option><option value="lilac">Lilás</option><option value="mint">Verde-menta</option><option value="yellow">Amarelo</option><option value="peach">Pêssego</option><option value="blue">Azul</option></select><button className="primary full" disabled={busy}>{busy?'Salvando...':editingSticker?'Salvar alterações':'Adicionar ao mural'}</button></form></section></main>;


  if (view === 'planet-detail' && selectedPlanet) return <main className="app-shell universe-immersive-shell planet-detail-shell">
    <button className="universe-exit-button" onClick={()=>setView('archive')}><ArrowLeft size={17}/><span>Galáxia</span></button>
    <section className={`planet-detail-page planet-tone-${selectedPlanet.color||'violet'}`}>
      <div className="planet-detail-hero">
        <div className="planet-detail-orb"><span>{selectedPlanet.symbol||'✦'}</span></div>
        <p className="universe-eyebrow">UM MUNDO PARTICULAR</p>
        <h1>{selectedPlanet.name}</h1>
        {selectedPlanet.description&&<p>{selectedPlanet.description}</p>}
        <button className="universe-create" onClick={()=>startPlanetMemory(selectedPlanet)}><Plus size={17}/> Adicionar lembrança</button>
      </div>
      <div className="planet-memory-heading"><div><span className="universe-eyebrow">O QUE ESTE MUNDO GUARDA</span><h2>Fragmentos de memória</h2></div><span>{planetMemories.length} {planetMemories.length===1?'LEMBRANÇA':'LEMBRANÇAS'}</span></div>
      {planetMemories.length===0?<div className="planet-memory-empty"><Sparkles size={28}/><h3>Este mundo ainda está em silêncio.</h3><p>Uma fotografia, um vídeo ou algumas palavras podem se tornar a primeira estrela deste planeta.</p><button className="universe-create" onClick={()=>startPlanetMemory(selectedPlanet)}><Plus size={16}/> Guardar primeira lembrança</button></div>:
        <div className="planet-memory-grid">{planetMemories.map(item=><article className="planet-memory-card" key={item.id}>
          {item.image_url?<img src={item.image_url} alt={item.title} loading="lazy"/>:item.video_url?<video src={item.video_url} controls playsInline preload="metadata"/>:<div className="planet-memory-fragment"><span>{item.kind==='letter'?'✉':item.kind==='music'?'♫':'✦'}</span></div>}
          <div className="planet-memory-card-body"><time>{formatDate(item.memory_date)}</time><h3>{item.title}</h3>{item.description&&<p>{item.description}</p>}{item.video_url&&item.image_url&&<video className="planet-memory-extra-video" src={item.video_url} controls playsInline preload="metadata"/>}<div className="planet-memory-card-actions"><button onClick={()=>editPlanetMemory(item)}><Pencil size={14}/> Editar</button><button onClick={()=>deletePlanetMemory(item)}><Trash2 size={14}/> Excluir</button></div></div>
        </article>)}</div>}
    </section>
  </main>;

  if (view === 'planet-memory-new' && selectedPlanet) return <main className="app-shell universe-immersive-shell planet-detail-shell">
    <button className="universe-exit-button" onClick={()=>setView('planet-detail')}><ArrowLeft size={17}/><span>Voltar ao planeta</span></button>
    <section className="content narrow universe-form-wrap planet-memory-form-wrap">
      <p className="universe-eyebrow">UM FRAGMENTO DE {selectedPlanet.name.toUpperCase()}</p>
      <h2 className="universe-form-title">{editingPlanetMemory?'Editar lembrança':'Guardar uma lembrança'}</h2>
      <p className="universe-form-copy">Cada detalhe merece um lugar neste mundo.</p>
      <form className="letter-form universe-form" onSubmit={savePlanetMemory}>
        <label>O que vamos guardar?</label><input value={planetMemoryDraft.title} onChange={e=>setPlanetMemoryDraft({...planetMemoryDraft,title:e.target.value})} placeholder="O nome desta lembrança..." maxLength={100} required/>
        <label>Data</label><input type="date" value={planetMemoryDraft.date} onChange={e=>setPlanetMemoryDraft({...planetMemoryDraft,date:e.target.value})} required/>
        <label>Tipo de fragmento</label><div className="planet-memory-kind-options">{[['fragment','Pequena lembrança'],['letter','Carta'],['music','Música']].map(([value,label])=><button type="button" className={planetMemoryDraft.kind===value?'selected':''} key={value} onClick={()=>setPlanetMemoryDraft({...planetMemoryDraft,kind:value})}>{label}</button>)}</div>
        <label>Fotografia (opcional)</label><label className="upload-field"><ImagePlus size={19}/><span>{planetMemoryImage?.name||'Escolher foto do celular'}</span><input type="file" accept="image/*" onChange={e=>setPlanetMemoryImage(e.target.files?.[0]||null)}/></label>
        <label>Vídeo (opcional · até 150 MB)</label><label className="upload-field"><span>{planetMemoryVideo?.name||'Escolher vídeo do celular'}</span><input type="file" accept="video/*" onChange={e=>setPlanetMemoryVideo(e.target.files?.[0]||null)}/></label>
        <label>A história por trás (opcional)</label><textarea rows="7" value={planetMemoryDraft.description} onChange={e=>setPlanetMemoryDraft({...planetMemoryDraft,description:e.target.value})} placeholder="Conte o que torna este momento especial..."/>
        <button className="universe-submit" disabled={busy}>{busy?'Guardando...':editingPlanetMemory?'Salvar alterações':'Guardar neste planeta'}</button>
      </form>
    </section>
  </main>;

  if (view === 'planet-new') return <main className="app-shell universe-app"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><section className="content narrow universe-form-wrap"><button className="universe-back" onClick={()=>{setView('archive');setSection('universe')}}><ArrowLeft size={16}/> Voltar ao universo</button><p className="universe-eyebrow">UM NOVO MUNDO ESTÁ NASCENDO</p><h2 className="universe-form-title">{editingPlanet?'Editar planeta':'Criar planeta'}</h2><p className="universe-form-copy">Todo planeta pode guardar um significado só dele. Não existe ordem certa para os mundos.</p><form className="letter-form universe-form" onSubmit={savePlanet}><label>Nome do planeta</label><input value={planetDraft.name} onChange={e=>setPlanetDraft({...planetDraft,name:e.target.value})} placeholder="Ex.: Nosso refúgio" maxLength={60} required/><label>O que esse mundo representa?</label><textarea rows="4" value={planetDraft.description} onChange={e=>setPlanetDraft({...planetDraft,description:e.target.value})} placeholder="Conte um pouco sobre esse planeta..."/><label>Atmosfera</label><div className="planet-color-options">{[['violet','Violeta'],['blue','Azul'],['rose','Rosa'],['gold','Dourado'],['teal','Turquesa']].map(([value,label])=><button type="button" key={value} className={`planet-color-choice planet-tone-${value} ${planetDraft.color===value?'selected':''}`} onClick={()=>setPlanetDraft({...planetDraft,color:value})}>{label}</button>)}</div><label>Símbolo</label><div className="planet-symbol-options">{['✦','☾','♡','✧','♆','☼'].map(symbol=><button type="button" key={symbol} className={planetDraft.symbol===symbol?'selected':''} onClick={()=>setPlanetDraft({...planetDraft,symbol})}>{symbol}</button>)}</div><button className="universe-submit" disabled={busy}>{busy?'Criando...':editingPlanet?'Salvar planeta':'Fazer nascer este planeta'}</button></form></section></main>;

  if (view === 'entry-new') return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><section className="content narrow"><button className="back" onClick={()=>setView('archive')}><ArrowLeft size={16}/> Voltar</button><p className="eyebrow">UM NOVO REGISTRO</p><h2>{entryDraft.kind==='workout'?'Registrar atividade':entryDraft.kind==='diary'?'Escrever no diário':entryDraft.kind==='music'?'Guardar uma música':'Registrar uma conquista'}</h2><form className="letter-form" onSubmit={saveEntry}><label>Data</label><input type="date" value={entryDraft.date} onChange={e=>setEntryDraft({...entryDraft,date:e.target.value})} required/><label>{entryDraft.kind==='music'?'Nome da música':'Título'}</label><input value={entryDraft.kind==='music'?entryDraft.song:entryDraft.title} onChange={e=>setEntryDraft({...entryDraft,[entryDraft.kind==='music'?'song':'title']:e.target.value, ...(entryDraft.kind==='music'?{title:e.target.value}:{})})} placeholder={entryDraft.kind==='music'?'Nome da canção':'Como foi esse dia?'} required/>{entryDraft.kind==='workout' && <><label>Atividade</label><select value={entryDraft.activity} onChange={e=>setEntryDraft({...entryDraft,activity:e.target.value})}><option value="academia">Academia</option><option value="corrida">Corrida</option><option value="natacao">Natação</option></select><label>Duração em minutos (opcional)</label><input type="number" min="0" step="1" value={entryDraft.duration} onChange={e=>setEntryDraft({...entryDraft,duration:e.target.value})} placeholder="Ex.: 45"/>{entryDraft.activity!=='academia' && <><label>Distância em km (opcional)</label><input type="number" min="0" step="0.01" value={entryDraft.distance} onChange={e=>setEntryDraft({...entryDraft,distance:e.target.value})} placeholder="Ex.: 5"/></>}{entryDraft.activity==='academia' && <><label>Carga, exercício ou observação (opcional)</label><input value={entryDraft.metric} onChange={e=>setEntryDraft({...entryDraft,metric:e.target.value})} placeholder="Ex.: supino 50 kg"/></>}</>}{entryDraft.kind==='music' && <><label>Artista (opcional)</label><input value={entryDraft.artist} onChange={e=>setEntryDraft({...entryDraft,artist:e.target.value})} placeholder="Quem canta?"/><label>Link da música no Spotify (opcional)</label><input type="url" value={entryDraft.spotify_url} onChange={e=>setEntryDraft({...entryDraft,spotify_url:e.target.value})} placeholder="https://open.spotify.com/track/... - cole o link compartilhado"/><p className="muted">No Spotify, toque em Compartilhar e depois Copiar link.</p><label>O que essa música representa? (opcional)</label></>}{entryDraft.kind==='milestone' && <><label>Categoria (opcional)</label><input value={entryDraft.metric} onChange={e=>setEntryDraft({...entryDraft,metric:e.target.value})} placeholder="Corpo, mente, espiritualidade..."/></>}{entryDraft.kind!=='music' && <label>{entryDraft.kind==='diary'?'Seu registro':'Observações (opcional)'}</label>}{entryDraft.kind!=='music' && <textarea rows="7" value={entryDraft.body} onChange={e=>setEntryDraft({...entryDraft,body:e.target.value})} placeholder={entryDraft.kind==='diary'?'Escreva sobre seu dia...':'Como foi? O que você quer guardar desse momento?'}/>}{entryDraft.kind==='music' && <textarea rows="5" value={entryDraft.body} onChange={e=>setEntryDraft({...entryDraft,body:e.target.value})} placeholder="Uma lembrança, uma frase ou o motivo de guardar essa canção..."/>}<button className="primary full" disabled={busy}>{busy?'Salvando...':editingEntry?'Salvar alterações':'Guardar registro'}</button></form></section></main>;

  if (view === 'read' && selected && isLetterLocked(selected)) return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><article className="content narrow"><button className="back" onClick={()=>setView('archive')}><ArrowLeft size={16}/> Arquivo de cartas</button><div className="letter-locked-panel"><Clock3 size={34}/><p className="eyebrow">CARTA RESERVADA</p><h2>Esta carta ainda está guardada.</h2><p>Ela poderá ser aberta em {formatDate(selected.unlock_date)}.</p></div></article></main>;

  if (view === 'read' && selected) return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><article className="content narrow letter-reading-page"><button className="back letter-reading-back" onClick={()=>setView('archive')}><ArrowLeft size={16}/> Todas as cartas</button><header className="letter-reading-heading"><span className="letter-reading-symbol" aria-hidden="true">✧</span><p className="eyebrow">UM REGISTRO GUARDADO COM CARINHO</p><p className="letter-reading-number">CARTA {String(selected.number).padStart(3,'0')}</p><h2 className="serif">{selected.title}</h2><time>{formatDate(selected.date)}</time></header><div className="letter-reading-paper"><div className="letter-reading-paper-top"><span>Cartas para Mariana</span><span aria-hidden="true">❧</span></div><div className="letter-paper"><div className="letter-body">{selected.body}</div></div><div className="letter-reading-signoff" aria-hidden="true">com carinho,</div></div><div className="letter-reading-actions"><button className="secondary full" onClick={()=>editLetter(selected)}>Editar esta carta</button><button className="danger-button full" disabled={busy} onClick={()=>deleteLetter(selected)}><Trash2 size={16}/> Mover para a Lixeira</button></div></article></main>;

  if (view === 'memory-read' && selectedMemory) {
    const album = memories.slice().sort((a,b)=>new Date(a.memory_date)-new Date(b.memory_date));
    const currentIndex = album.findIndex(m=>m.id===selectedMemory.id);
    const goMemory = (step) => {
      const next = album[currentIndex+step];
      if(next) setSelectedMemory(next);
    };

    return <main className="app-shell"><Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/><article className="content narrow memory-album-page">
      <button className="back" onClick={()=>setView('archive')}><ArrowLeft size={16}/> Voltar ao álbum</button>
      <div className="memory-album-top"><span className="eyebrow">PÁGINA {String(currentIndex+1).padStart(2,'0')} · {String(album.length).padStart(2,'0')}</span><span className="memory-album-caption">Uma lembrança de cada vez</span></div>
      <div className="memory-album-frame">{selectedMemory.image_url ? <img className="memory-detail-image" src={selectedMemory.image_url} alt={selectedMemory.title} loading="lazy" decoding="async"/> : selectedMemory.video_url ? <video className="memory-detail-image" src={selectedMemory.video_url} controls playsInline preload="metadata" aria-label={selectedMemory.title}/> : <div className="memory-detail-empty"><Shell size={42}/><span>Esta lembrança também merece seu espaço.</span></div>}</div>{selectedMemory.video_url && selectedMemory.image_url && <video style={{width:'100%',maxHeight:'70vh',borderRadius:'14px',marginTop:'14px',background:'#000'}} className="memory-video-player" src={selectedMemory.video_url} controls playsInline preload="metadata" aria-label={`Vídeo: ${selectedMemory.title}`}/>}
      <div className="memory-album-heading"><p className="eyebrow">GUARDADO EM {formatDate(selectedMemory.memory_date)}</p><h2 className="serif">{selectedMemory.title}</h2></div>
      {selectedMemory.description && <div className="memory-album-note"><div className="letter-body">{selectedMemory.description}</div></div>}
      <div className="memory-details">{selectedMemory.place && <p><MapPin size={16}/>{selectedMemory.place}</p>}{selectedMemory.music && <p><Music2 size={16}/>{selectedMemory.music}</p>}</div>
      <div className="memory-album-navigation"><button className="secondary" disabled={currentIndex<=0} onClick={()=>goMemory(-1)}><ChevronLeft size={17}/> Anterior</button><span>{currentIndex+1} de {album.length}</span><button className="secondary" disabled={currentIndex===album.length-1} onClick={()=>goMemory(1)}>Próxima <ChevronRight size={17}/></button></div>
      <button className="secondary full" onClick={()=>editMemory(selectedMemory)}><Feather size={16}/> Editar lembrança</button><button className="danger-button full" disabled={busy} onClick={()=>deleteMemory(selectedMemory)}><Trash2 size={16}/> Mover para a Lixeira</button>
    </article></main>;
  }

  return <main className="app-shell">
    <Header email={session.user.email} onLogout={()=>supabase.auth.signOut({ scope: 'global' })} onHome={()=>setView('home')}/>
    <section className="hero">
      <div className="hero-image">
        {heroPhoto && <img key={heroPhoto.id} className="hero-slideshow-image" loading="eager" decoding="async" src={heroPhoto.image_url} alt={heroPhoto.title || 'Fotografia guardada no scrapbook'} />}
        <style>{`@keyframes heroPhotoFade { from { opacity: .35; } to { opacity: 1; } } .hero-slideshow-image { animation: heroPhotoFade 900ms ease; }`}</style>
      </div>
      <p className="eyebrow">UM ARQUIVO DE LEMBRANÇAS</p>
      <h1>Cartas para Mariana</h1>
      <p className="tagline">Palavras, imagens e pequenos instantes.</p>
      <p className="hero-copy">Um espaço pessoal para registrar o que foi vivido e organizar, com carinho, as lembranças.</p>
      <div className="stats"><div><strong>{letters.length}</strong><span>cartas</span></div><div><strong>{memories.length}</strong><span>memórias</span></div><div><strong>∞</strong><span>páginas</span></div></div>
    </section>

    <section className="content">
      <ArchiveNavigation section={section} onNavigate={openSection} onHome={()=>setView('home')}/>

      {section === 'bible' ? <BibleReadingPlan progress={bibleProgress} onToggle={toggleBibleReading}/> : section === 'games' ? (
        selectedGame === 'termo' ? (
          <TermoGame
            supabase={supabase}
            userId={session.user.id}
            onBack={() => setSelectedGame(null)}
          />
        ) : selectedGame === 'musica' ? (
          <UmaPalavraUmaMusica
            supabase={supabase}
            userId={session.user.id}
            onBack={() => setSelectedGame(null)}
          />
        ) : selectedGame === 'top3' ? (
          <Top3Game onBack={() => setSelectedGame(null)} />
        ) : (
          <div className="termo-page">
            <div className="termo-intro">
              <p className="eyebrow">UM MOMENTO DE DIVERSÃO</p>
              <h1>Nossos jogos</h1>
              <p>Pequenas disputas, boas músicas e momentos para guardar.</p>
            </div>

            <div className="termo-panel">
              <button
                className="primary-btn music-game-main-button"
                onClick={() => setSelectedGame('termo')}
              >
                <Trophy size={20} />
                Termo
              </button>

              <button
                className="primary-btn music-game-main-button"
                onClick={() => setSelectedGame('musica')}
              >
                <Music2 size={20} />
                Uma palavra, uma música
              </button>

              <button
                className="primary-btn music-game-main-button"
                onClick={() => setSelectedGame('top3')}
              >
                <Trophy size={20} />
                Top 3
              </button>

              <div className="music-game-small-note">
                Em breve, outros jogos.
              </div>
            </div>
          </div>
        )
      ) : section==='universe' ? <UniverseView planets={planets} onCreate={()=>{setEditingPlanet(null);setPlanetDraft({name:'',description:'',color:'violet',symbol:'✦'});setView('planet-new')}} onEdit={editPlanet} onDelete={deletePlanet}/> : section==='trash' ? <>
        <div className="section-heading"><div><p className="eyebrow">REGISTROS REMOVIDOS</p><h2>Sua Lixeira</h2></div></div>
        <p className="scrapbook-intro">Os itens ficam aqui até você restaurá-los ou excluí-los definitivamente. Fotografias são preservadas enquanto estiverem na Lixeira.</p>
        {trashItems.length===0?<div className="empty scrapbook-empty"><Trash2 size={28}/><p>A Lixeira está vazia.</p><span>Quando você mover algo para cá, poderá recuperar por aqui.</span></div>:<div className="trash-list">{trashItems.map(item=><article className="trash-card" key={`${item.trash_table}-${item.id}`}><div className="trash-card-copy"><span className="eyebrow">{item.trash_label} · {formatDate(String(item.trash_date).slice(0,10))}</span><h3>{item.title||item.song||item.caption||item.name||'Registro sem título'}</h3><p>{item.body||item.description||item.caption||item.category||'Item guardado na Lixeira.'}</p></div><div className="trash-card-actions"><button className="secondary" disabled={busy} onClick={()=>restoreTrashItem(item)}>Restaurar</button><button className="danger-button" disabled={busy} onClick={()=>permanentlyDeleteTrashItem(item)}>Excluir definitivamente</button></div></article>)}</div>}
      </> : section==='letters' ? <>
        <div className="section-heading"><div><p className="eyebrow">SEU ARQUIVO PESSOAL</p><h2>Cartas escritas</h2></div><button className="primary" onClick={startNew}><Plus size={17}/> Nova carta</button></div>
        <div className="toolbar"><div className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar nas cartas..."/></div></div>
        {filtered.length===0?<div className="empty"><Feather size={28}/><p>Ainda não há cartas aqui.</p><span>Quando quiser, escreva a primeira.</span><button className="secondary" disabled={busy} onClick={importInitialLetters}>Importar cartas 001 e 002</button></div>:<div className="letter-list">{filtered.slice().sort((a,b)=>b.number-a.number).map(l=>{const locked=isLetterLocked(l);return <button className={`letter-card ${locked?'letter-card-locked':''}`} key={l.id} onClick={()=>{if(!locked){setSelected(l);setView('read')}}} disabled={locked}><div className="letter-number">{locked?<Clock3 size={18}/>:String(l.number).padStart(3,'0')}</div><div className="letter-meta"><span>{locked?`GUARDADA ATÉ ${formatDate(l.unlock_date)}`:formatDate(l.date)}</span><h3>{locked?'Uma carta esperando seu momento':l.title}</h3><p>{locked?'O conteúdo permanece fechado até a data escolhida.':`${l.body.slice(0,145)}${l.body.length>145?'…':''}`}</p></div><span className="arrow">{locked?'⌛':'↗'}</span></button>})}</div>}
      </> : section==='memories' ? <>
        <div className="section-heading"><div><p className="eyebrow">RECORTES DE UMA HISTÓRIA</p><h2>Pequenas grandes memórias</h2></div><button className="primary" onClick={()=>setView('memory-new')}><Plus size={17}/> Nova memória</button></div>
        <p className="scrapbook-intro">Fotografias, lugares, músicas e histórias guardadas como páginas de um álbum.</p>
        {memories.length===0 ? <div className="empty scrapbook-empty"><Shell size={30}/><p>Este álbum ainda está em branco.</p><span>Quando quiser, escolha uma lembrança para preencher a primeira página.</span><button className="secondary" onClick={()=>setView('memory-new')}><Plus size={16}/> Criar primeira memória</button></div> : <div className="scrapbook-grid">{memories.map((m,i)=><button className={`memory-card paper-${i%3}`} key={m.id} onClick={()=>{setSelectedMemory(m);setView('memory-read')}}>{m.image_url ? <img src={m.image_url} alt={m.title} loading="lazy" decoding="async"/> : m.video_url ? <video className="memory-video-preview" src={m.video_url} muted autoPlay loop playsInline preload="auto" aria-label={`Prévia do vídeo: ${m.title}`}/> : <div className="memory-placeholder"><Shell size={28}/></div>}<span className="memory-date"><CalendarDays size={12}/>{formatDate(m.memory_date)}</span><h3>{m.title}</h3>{m.description && <p>{m.description}</p>}<div className="memory-card-meta">{m.place && <span><MapPin size={12}/>{m.place}</span>}{m.music && <span><Music2 size={12}/>{m.music}</span>}</div><span className="tape"/></button>)}</div>}
      </> : section==='diary' ? <>
        <div className="section-heading"><div><p className="eyebrow">PENSAMENTOS E APRENDIZADOS</p><h2>Meu diário</h2></div><button className="primary" onClick={()=>startEntry('diary')}><Plus size={17}/> Novo texto</button></div>
        <p className="scrapbook-intro">Um lugar para escrever sobre os dias como eles são.</p>
        <EntryList entries={entries.filter(x=>x.kind==='diary')} onDelete={deleteEntry} onEdit={editEntry}/>
      </> : section==='journey' ? <>
        <div className="section-heading"><div><p className="eyebrow">CORPO, MENTE E CONQUISTAS</p><h2>Minha jornada</h2></div><button className="primary" onClick={()=>startEntry('workout')}><Plus size={17}/> Registrar treino</button></div>
        <p className="scrapbook-intro">Pequenas pérolas de constância. Cada passo conta, inclusive respeitar o descanso.</p>
        <p className="muted">Resumo deste mês</p>
        <div className="movement-stats"><div><Dumbbell/><strong>{entries.filter(x=>x.kind==='workout'&&x.activity==='academia'&&x.entry_date.slice(0,7)===today().slice(0,7)).length}</strong><span>Academia</span></div><div><Footprints/><strong>{entries.filter(x=>x.kind==='workout'&&x.activity==='corrida'&&x.entry_date.slice(0,7)===today().slice(0,7)).length}</strong><span>Corridas</span></div><div><Waves/><strong>{entries.filter(x=>x.kind==='workout'&&x.activity==='natacao'&&x.entry_date.slice(0,7)===today().slice(0,7)).length}</strong><span>Natações</span></div></div>
        <div className="section-heading subheading"><h2>Histórico de atividades</h2><button className="secondary" onClick={()=>startEntry('milestone')}><Plus size={15}/> Nova conquista</button></div>
        <EntryList entries={entries.filter(x=>x.kind==='workout'||x.kind==='milestone')} onDelete={deleteEntry} onEdit={editEntry}/>
      </> : section==='stickers' ? <>
        <div className="section-heading"><div><p className="eyebrow">UM MURAL DE REFERÊNCIAS</p><h2>Pequenas coisas</h2></div><button className="primary" onClick={()=>{setEditingSticker(null);setStickerDraft({title:'',caption:'',category:'Outras pequenas coisas',color:'pink'});setView('sticker-new')}}><Plus size={17}/> Novo adesivo</button></div>
        <p className="scrapbook-intro">Imagens, desenhos e detalhes que guardam pequenas histórias.</p>
        {stickers.length===0 ? (
          <div className="empty scrapbook-empty">
            <Heart size={28}/>
            <p>Seu mural ainda está em branco.</p>
            <span>Comece adicionando uma imagem, uma ilustração ou uma pequena referência.</span>
          </div>
        ) : (
          <>
            <p className="sticker-hint">Um cantinho para reunir todas as pequenas coisas que fazem parte da nossa história.</p>
            <div className="sticker-wall">
              {stickers.map((s,i) => (
                <article className={`sticker-card sticker-${s.color||'pink'} sticker-tilt-${i%4}`} key={s.id}>
                  {s.image_url ? <img src={s.image_url} alt={s.title} loading="lazy" decoding="async"/> : <div className="sticker-emoji">✦</div>}
                  <h3>{s.title}</h3>
                  {s.caption && <p>{s.caption}</p>}
                  <small>{s.category}</small>
                  <div className="sticker-actions">
                    <button onClick={() => editSticker(s)}>Editar</button>
                    <button onClick={() => deleteSticker(s)}>Excluir</button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </> : section==='music' ? <MusicLibrary entries={entries.filter(x=>x.kind==='music')} onAdd={()=>startEntry('music')} onDelete={deleteEntry} onEdit={editEntry}/> : section==='timeline' ? <>
        <div className="section-heading"><div><p className="eyebrow">CAPÍTULOS DE UMA HISTÓRIA</p><h2>Nossa história</h2></div></div>
        <p className="scrapbook-intro">Uma linha do tempo feita de palavras, fotografias, canções e pequenos passos.</p>
        <TimelineView letters={letters.filter(l=>!isLetterLocked(l))} memories={memories} entries={entries}/>
      </> : <>
        <div className="section-heading"><div><p className="eyebrow">UM OLHAR SOBRE O TEMPO</p><h2>Calendário</h2></div></div>
        <CalendarView month={calendarMonth} setMonth={setCalendarMonth} entries={entries} letters={letters} memories={memories}/>
      </>}

      <p className="footer-note"><Shell size={16}/> Um álbum de lembranças, no seu próprio tempo.</p>
    </section>
  </main>;
}

function BibleReadingPlan({progress,onToggle}) {
  const completedJoao = progress.filter(item=>item.joao_read).length;
  const completedMari = progress.filter(item=>item.mari_read).length;
  const completedBoth = progress.filter(item=>item.joao_read&&item.mari_read).length;
  const [expanded,setExpanded] = useState(1);
  const days = BIBLE_PLAN.map(item=>({...item,dayNumber:Math.floor((Date.parse(item.date+"T00:00:00Z")-Date.UTC(2027,0,1))/86400000)+1}));
  const dayStatus = day => progress.find(item => item.day_number === day);
  const dateLabel = value => new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',timeZone:'UTC'}).format(new Date(value+"T12:00:00Z")).replace('.','');
  return <section className="bible-plan">
    <div className="bible-plan-hero">
      <div className="bible-plan-icon"><BookMarked size={27}/></div>
      <p className="eyebrow">PLANO DE LEITURA · INAJDN 2027</p>
      <h2>365 dias com a Palavra de Deus</h2>
      <p>O roteiro de leitura organizado por personagens e histórias bíblicas, conforme o plano que você enviou.</p>
      <div className="bible-plan-stats">
        <div><strong>{completedJoao}/365</strong><span>João</span></div>
        <div><strong>{completedMari}/365</strong><span>Mari</span></div>
        <div><strong>{completedBoth}/365</strong><span>Os dois</span></div>
      </div>
    </div>
    <div className="bible-plan-note"><strong>Como acompanhar</strong><p>Abra o dia correspondente, leia a passagem indicada e marque separadamente quando João e/ou Mari concluírem.</p><small>As datas, personagens e referências seguem o PDF Plano de Leitura INAJDN 2027.</small></div>
    <div className="bible-plan-heading"><div><p className="eyebrow">SUA CAMINHADA</p><h3>Janeiro a dezembro de 2027</h3></div><span>{progress.filter(item=>item.joao_read||item.mari_read).length} dias iniciados</span></div>
    <div className="bible-day-grid">
      {days.map(({date,character,reading,dayNumber})=>{
        const item=dayStatus(dayNumber);
        const joao=Boolean(item?.joao_read), mari=Boolean(item?.mari_read);
        return <article className={`bible-day-card ${joao||mari?'has-reading':''} ${expanded===dayNumber?'is-expanded':''}`} key={date}>
          <button className="bible-day-toggle" type="button" onClick={()=>setExpanded(expanded===dayNumber?null:dayNumber)} aria-expanded={expanded===dayNumber}>
            <span className="bible-day-number">DIA {String(dayNumber).padStart(3,'0')} · {dateLabel(date)}</span>
            <span className="bible-day-state">{joao&&mari?'♡':joao?'J':mari?'M':'+'}</span>
          </button>
          {expanded===dayNumber&&<div className="bible-day-details">
            <p className="bible-reading-character">{character}</p>
            <ul className="bible-reading-list"><li>{reading}</li></ul>
            <label className="bible-reader-check"><input type="checkbox" checked={joao} onChange={event=>onToggle(dayNumber,'joao',event.target.checked)}/><span>João já leu</span></label>
            <label className="bible-reader-check"><input type="checkbox" checked={mari} onChange={event=>onToggle(dayNumber,'mari',event.target.checked)}/><span>Mari já leu</span></label>
          </div>}
        </article>;
      })}
    </div>
    <p className="bible-plan-footnote">O acompanhamento é independente: marcar a leitura de uma pessoa não marca automaticamente a da outra.</p>
  </section>;
}
const CATHOLIC_SCRIPTURE_BOOKS = [
  ["Gênesis",50],["Êxodo",40],["Levítico",27],["Números",36],["Deuteronômio",34],
  ["Josué",24],["Juízes",21],["Rute",4],["1 Samuel",31],["2 Samuel",24],
  ["1 Reis",22],["2 Reis",25],["1 Crônicas",29],["2 Crônicas",36],["Esdras",10],
  ["Neemias",13],["Tobias",14],["Judite",16],["Ester",16],["1 Macabeus",16],
  ["2 Macabeus",15],["Jó",42],["Salmos",150],["Provérbios",31],["Eclesiastes",12],
  ["Cântico dos Cânticos",8],["Sabedoria",19],["Eclesiástico",51],["Isaías",66],
  ["Jeremias",52],["Lamentações",5],["Baruc",6],["Ezequiel",48],["Daniel",14],
  ["Oseias",14],["Joel",3],["Amós",9],["Abdias",1],["Jonas",4],["Miqueias",7],
  ["Naum",3],["Habacuc",3],["Sofonias",3],["Ageu",2],["Zacarias",14],["Malaquias",4],
  ["Mateus",28],["Marcos",16],["Lucas",24],["João",21],["Atos dos Apóstolos",28],
  ["Romanos",16],["1 Coríntios",16],["2 Coríntios",13],["Gálatas",6],["Efésios",6],
  ["Filipenses",4],["Colossenses",4],["1 Tessalonicenses",5],["2 Tessalonicenses",3],
  ["1 Timóteo",6],["2 Timóteo",4],["Tito",3],["Filemom",1],["Hebreus",13],
  ["Tiago",5],["1 Pedro",5],["2 Pedro",3],["1 João",5],["2 João",1],["3 João",1],
  ["Judas",1],["Apocalipse",22]
];

const DAILY_SCRIPTURE_THEMES = [
  "Hoje, acolha a Palavra com calma e perceba o que Deus deseja cultivar em seu coração.",
  "Leve esta leitura para a oração e entregue a Deus aquilo que você não consegue controlar.",
  "Peça ao Senhor sabedoria para transformar esta Palavra em uma atitude concreta.",
  "Leia devagar, agradeça pela presença de Deus e guarde uma frase no coração.",
  "Deixe esta passagem renovar sua esperança e fortalecer sua caminhada.",
  "Reflita sobre como viver hoje com mais fé, caridade, paciência e misericórdia.",
  "Converse com Deus sobre o que esta leitura despertou em você."
];

function buildDailyScriptures() {
  const chapters = CATHOLIC_SCRIPTURE_BOOKS.flatMap(([book,total]) =>
    Array.from({length:total},(_,index)=>({book,chapter:index+1}))
  );
  return Array.from({length:365},(_,index)=>{
    const chapterIndex = Math.floor(index*chapters.length/365);
    const passage = chapters[chapterIndex];
    return [
      `${passage.book} ${passage.chapter}`,
      DAILY_SCRIPTURE_THEMES[index % DAILY_SCRIPTURE_THEMES.length]
    ];
  });
}

const DAILY_SCRIPTURE_PASSAGES = buildDailyScriptures();

function DailyPearl({items,onOpen}) {
  const [opened,setOpened]=useState(false);
  const [selection,setSelection]=useState(null);
  const [ready,setReady]=useState(false);
  const today = new Date();
  const dayOfYear = Math.floor((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-Date.UTC(today.getFullYear(),0,1))/86400000);
  const dateKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const plannedReading = BIBLE_PLAN.find(item => item.date === dateKey);
  const dailyPassage = plannedReading
    ? [plannedReading.reading, `Personagem: ${plannedReading.character}. Leia a passagem com calma e transforme a Palavra em oração.`]
    : DAILY_SCRIPTURE_PASSAGES[dayOfYear % DAILY_SCRIPTURE_PASSAGES.length];
  const validItems=items.filter(item=>item?.id&&item.title);
  const itemSignature=validItems.map(item=>`${item.id}:${item.type}`).sort().join("|");
  const dayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};

  useEffect(()=>{
    if(!validItems.length){setReady(true);return;}
    const storageKey="daily-pearl-v3";
    const todayKey=dayKey();
    const byId=new Map(validItems.map(item=>[item.id,item]));
    let saved=null;
    try { saved=JSON.parse(localStorage.getItem(storageKey)||"null"); } catch { saved=null; }
    if(saved?.date===todayKey&&byId.has(saved.selectedId)){
      setSelection(byId.get(saved.selectedId));setReady(true);return;
    }
    let used=Array.isArray(saved?.used)?saved.used.filter(id=>byId.has(id)):[];
    let available=validItems.filter(item=>!used.includes(item.id));
    if(!available.length){used=[];available=[...validItems];}
    const groups=available.reduce((acc,item)=>{(acc[item.type] ||= []).push(item);return acc;},{});
    const categories=Object.keys(groups);
    const previousCategory=saved?.lastCategory;
    const alternate=categories.filter(category=>category!==previousCategory);
    const categoryPool=alternate.length?alternate:categories;
    const category=categoryPool[Math.floor(Math.random()*categoryPool.length)];
    const pool=groups[category];
    const chosen=pool[Math.floor(Math.random()*pool.length)];
    try { localStorage.setItem(storageKey,JSON.stringify({date:todayKey,selectedId:chosen.id,lastCategory:category,used:[...used,chosen.id]})); } catch {}
    setSelection(chosen);setOpened(false);setReady(true);
  },[itemSignature]);

  if(!ready)return <section className="daily-pearl-loading" aria-label="Preparando a pérola do dia"><span/></section>;
  if(!selection)return <section className="daily-pearl-empty"><Shell size={24}/><p>As pérolas de hoje ainda estão por nascer.</p><span>Quando uma nova lembrança for guardada, ela poderá aparecer aqui.</span></section>;

  return <section className={`daily-pearl ${opened?'is-open':''}`} aria-label="Pérola do Dia">
    <div className="daily-pearl-copy"><p className="eyebrow">UM PRESENTE DO SEU MAR DE MEMÓRIAS</p><h2>Pérola do Dia</h2><p>O mar guardou uma lembrança para você...</p><span className="daily-pearl-hint">Toque na concha para descobrir sua pérola</span></div>
    <button type="button" className="daily-pearl-shell-button" onClick={()=>setOpened(value=>!value)} aria-expanded={opened} aria-label={opened?'Fechar a concha':'Abrir a concha e revelar a pérola'}>
      <span className="daily-pearl-glow"/>
      <svg className="daily-pearl-shell daily-pearl-shell-bottom" viewBox="0 0 320 230" aria-hidden="true">
        <defs><linearGradient id="clamLower" x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#fff8ed"/><stop offset=".38" stopColor="#e7cbd2"/><stop offset=".76" stopColor="#c99aa6"/><stop offset="1" stopColor="#98717a"/></linearGradient><radialGradient id="clamLowerGlow"><stop stopColor="#fff" stopOpacity=".8"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient></defs>
        <path d="M160 216 C119 213 72 199 40 169 C10 141 7 105 22 77 C37 48 67 31 94 25 C111 21 126 22 139 28 C153 34 167 34 181 28 C194 22 209 21 226 25 C253 31 283 48 298 77 C313 105 310 141 280 169 C248 199 201 213 160 216Z" fill="url(#clamLower)" stroke="#fff4e5" strokeWidth="5"/>
        <g fill="none" stroke="#fffaf0" strokeOpacity=".58" strokeWidth="2.5" strokeLinecap="round"><path d="M160 211L22 112"/><path d="M160 211L34 78"/><path d="M160 211L68 43"/><path d="M160 211L106 27"/><path d="M160 211L160 25"/><path d="M160 211L214 27"/><path d="M160 211L252 43"/><path d="M160 211L286 78"/><path d="M160 211L298 112"/></g>
        <ellipse cx="160" cy="103" rx="120" ry="88" fill="url(#clamLowerGlow)" opacity=".25"/>
      </svg>
      <svg className="daily-pearl-shell daily-pearl-shell-top" viewBox="0 0 320 230" aria-hidden="true">
        <defs><linearGradient id="clamUpper" x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#fffaf1"/><stop offset=".36" stopColor="#f0d7df"/><stop offset=".72" stopColor="#d7aebd"/><stop offset="1" stopColor="#a77d8d"/></linearGradient></defs>
        <path d="M160 216 C119 213 72 199 40 169 C10 141 7 105 22 77 C37 48 67 31 94 25 C111 21 126 22 139 28 C153 34 167 34 181 28 C194 22 209 21 226 25 C253 31 283 48 298 77 C313 105 310 141 280 169 C248 199 201 213 160 216Z" fill="url(#clamUpper)" stroke="#fff8ed" strokeWidth="5"/>
        <g fill="none" stroke="#fffdf6" strokeOpacity=".72" strokeWidth="2.5" strokeLinecap="round"><path d="M160 211L22 112"/><path d="M160 211L34 78"/><path d="M160 211L68 43"/><path d="M160 211L106 27"/><path d="M160 211L160 25"/><path d="M160 211L214 27"/><path d="M160 211L252 43"/><path d="M160 211L286 78"/><path d="M160 211L298 112"/></g>
        <path d="M31 104C45 57 91 28 139 27" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="6" strokeLinecap="round"/>
      </svg>
      <span className="daily-pearl-orb"/>
    </button>
    <div className="daily-pearl-reveal" aria-live="polite"><span className="daily-pearl-label">UMA LEMBRANÇA REENCONTRADA</span><h3>{selection.title}</h3><p>{selection.subtitle}</p><button type="button" className="daily-pearl-link" onClick={()=>onOpen(selection)}>Reencontrar lembrança <span>↗</span></button></div>
    <div className="daily-pearl-scripture">
      <span className="daily-pearl-label">LEITURA BÍBLICA DO DIA</span>
      <h3>{dailyPassage[0]}</h3>
      <p>{dailyPassage[1]}</p>
      <span className="daily-pearl-scripture-note">Reserve um instante para ler, rezar e guardar essa Palavra no coração.</span>
    </div>
    <p className="daily-pearl-footnote">Algumas lembranças repousam como conchas na areia. Hoje, o mar trouxe uma delas de volta.</p>
  </section>;
}

function UniverseView({planets,onCreate,onEdit,onDelete,onExplore}) {
  const [activePlanet,setActivePlanet]=useState(null);
  const [starOpen,setStarOpen]=useState(false);
  const tones=['violet','blue','rose','gold','teal'];
  const today=new Date();
  const localToday=new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime();
  const traceDate=new Date(2027,0,8).getTime();
  const revealDate=new Date(2027,0,15).getTime();
  const scheduledStage=localToday>=revealDate?3:localToday>=traceDate?2:1;
  // Preview is opt-in through the URL and never changes the real release dates.
  const previewParam=new URLSearchParams(window.location.search).get('mysteryPreview');
  const previewStage=['1','2','3'].includes(previewParam)?Number(previewParam):null;
  const mysteryStage=previewStage||scheduledStage;
  const mysteryCopy=mysteryStage===1
    ? {eyebrow:'SINAL DESCONHECIDO · 01',title:'Você percebeu?',body:'Há uma luz nova neste céu. Ela não estava aqui antes — e, por enquanto, ninguém sabe de onde veio.'}
    : mysteryStage===2
      ? {eyebrow:'O SINAL CONTINUA · 02',title:'A luz deixou um rastro.',body:'Pequenos pontos começaram a surgir ao redor dela. Ainda não formam um desenho completo, mas parecem pertencer à mesma história.'}
      : {eyebrow:'CONSTELAÇÃO DESCOBERTA · 03',title:'Algumas estrelas têm histórias próprias.',body:'O desenho escondido entre os pontos revela uma constelação antiga. Olhe com atenção: talvez você reconheça sua forma.'};
  const nextClueDate=mysteryStage===1?'08 JAN 2027':mysteryStage===2?'15 JAN 2027':null;

  return <section className="universe-page">
    <div className="universe-nebula universe-nebula-one"/><div className="universe-nebula universe-nebula-two"/>
    <div className="universe-topline"><span><Orbit size={15}/> ARQUIVO CELESTIAL</span><span>{planets.length} {planets.length===1?'PLANETA':'PLANETAS'}</span></div>
    <header className="universe-heading"><p className="universe-eyebrow"><Sparkles size={14}/> UM LUGAR QUE SÓ EXISTE AQUI</p><h1>Nosso Universo <em>Particular</em></h1><p>Existem mundos que só fazem sentido para quem já esteve neles.</p><div className="universe-heading-line"><span/></div></header>
    <div className="universe-actions"><div className="universe-note"><Star size={15}/> Cada planeta guarda um significado próprio.</div><button className="universe-create" onClick={onCreate}><Plus size={17}/> Criar planeta</button></div>

    <div className={`universe-mystery-sky mystery-stage-${mysteryStage}`}>
      <span className="universe-mystery-caption">{mysteryStage===1?'UM PONTO DE LUZ PARECE DIFERENTE':mysteryStage===2?'NOVOS PONTOS SURGIRAM NO CÉU':'UMA CONSTELAÇÃO FOI REVELADA'}</span>
      <button className="universe-mystery-star" type="button" onClick={()=>setStarOpen(true)} aria-label="Investigar a estrela desconhecida" title="Investigar sinal desconhecido">
        <span className="universe-mystery-star-halo"/>
        <span className="universe-mystery-star-core">✦</span>
      </button>
      {mysteryStage>=2&&<svg className="universe-mystery-traces" viewBox="0 0 320 112" aria-hidden="true">
        <path d="M160 8 L119 35 L91 72 L133 94 L188 90 L224 56 L201 24 L160 8" />
        <path d="M119 35 L188 90 M91 72 L224 56 M160 8 L133 94" />
        {[[160,8],[119,35],[91,72],[133,94],[188,90],[224,56],[201,24]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===0?3.2:2.1}/>)}
      </svg>}
      {mysteryStage===3&&<div className="universe-mystery-constellation-tag">CÂNCER · ♋</div>}
      <span className="universe-mystery-whisper">{mysteryStage===1?'talvez você tenha encontrado algo novo':mysteryStage===2?'os pontos parecem procurar um ao outro':'agora é possível reconhecer o desenho'}</span>
    </div>

    {planets.length===0 ? <div className="universe-empty"><div className="universe-empty-orb"><span>✦</span></div><h2>O espaço está esperando seus mundos.</h2><p>Crie o primeiro planeta. Escolha um nome, uma atmosfera e o significado que ele terá.</p><button className="universe-create" onClick={onCreate}><Plus size={17}/> Criar o primeiro planeta</button></div> : <div className="universe-map">{planets.map((planet,index)=><article key={planet.id} className={`universe-planet-card planet-tone-${tones.includes(planet.color)?planet.color:'violet'} planet-position-${index%8}`}><button className="universe-planet-open" onClick={()=>setActivePlanet(planet)} aria-label={`Explorar ${planet.name}`}><span className="universe-orb"><span className="universe-orb-symbol">{planet.symbol||'✦'}</span></span><strong>{planet.name}</strong><small>{planet.description||'Um mundo à espera de histórias.'}</small></button><div className="universe-planet-tools"><button onClick={()=>onEdit(planet)} aria-label={`Editar ${planet.name}`}><Pencil size={13}/></button><button onClick={()=>onDelete(planet)} aria-label={`Excluir ${planet.name}`}><X size={14}/></button></div></article>)}</div>}

    {starOpen&&<div className="universe-mystery-backdrop" role="presentation" onClick={()=>setStarOpen(false)}>
      <section className="universe-mystery-dialog" role="dialog" aria-modal="true" aria-labelledby="universe-mystery-title" onClick={event=>event.stopPropagation()}>
        <button className="universe-mystery-close" type="button" onClick={()=>setStarOpen(false)} aria-label="Fechar descoberta"><X size={18}/></button>
        <div className="universe-mystery-emblem"><span>✦</span></div>
        <p className="universe-mystery-eyebrow">{mysteryCopy.eyebrow}</p>
        <h2 id="universe-mystery-title">{mysteryCopy.title}</h2>
        <p className="universe-mystery-copy">{mysteryCopy.body}</p>
        {nextClueDate&&<p className="universe-mystery-next-date">PRÓXIMA PISTA · {nextClueDate}</p>}
        {mysteryStage===3&&<div className="universe-cancer-reveal">
          <svg viewBox="0 0 320 230" role="img" aria-label="Mapa estilizado da constelação de Câncer: asterismo em Y invertido, quadrilátero de estrelas em torno do aglomerado M44 e silhueta artística discreta de caranguejo">
            <g className="cancer-crab-silhouette" aria-hidden="true">
              {/* Raised claws, inspired by the supplied crab silhouette */}
              <path d="M126 112 C105 102 82 91 62 76 C43 62 33 43 43 28 C54 12 79 13 96 24 C108 32 113 45 109 57 C105 69 94 77 81 75 C91 91 111 99 132 105 Z"/>
              <path d="M194 112 C215 102 238 91 258 76 C277 62 287 43 277 28 C266 12 241 13 224 24 C212 32 207 45 211 57 C215 69 226 77 239 75 C229 91 209 99 188 105 Z"/>
              {/* Broad rounded shell */}
              <path d="M160 82 C125 82 101 101 101 128 C101 157 126 178 160 181 C194 178 219 157 219 128 C219 101 195 82 160 82 Z"/>
              {/* Eyes */}
              <circle cx="139" cy="87" r="5.2"/>
              <circle cx="181" cy="87" r="5.2"/>
              {/* Four walking legs */}
              <path d="M112 117 C88 108 67 111 48 124 L29 143 C48 140 66 132 83 132 C94 132 103 137 112 145 Z"/>
              <path d="M108 139 C85 136 66 145 51 163 L39 184 C58 177 74 164 91 160 C99 158 106 160 115 165 Z"/>
              <path d="M208 117 C232 108 253 111 272 124 L291 143 C272 140 254 132 237 132 C226 132 217 137 208 145 Z"/>
              <path d="M212 139 C235 136 254 145 269 163 L281 184 C262 177 246 164 229 160 C221 158 214 160 205 165 Z"/>
              {/* Lower swimmer legs */}
              <path d="M137 169 C129 184 124 199 130 213 C141 201 148 188 151 176 Z"/>
              <path d="M183 169 C191 184 196 199 190 213 C179 201 172 188 169 176 Z"/>
            </g>
            <g className="cancer-constellation-lines">
              <path d="M160 22 L160 75 L160 125 M160 75 L111 94 L160 125 L211 94 L160 75 M160 125 L104 181 M160 125 L246 181"/>
            </g>
            <g className="cancer-constellation-stars">
              <circle cx="160" cy="22" r="3.1"/>
              <circle cx="160" cy="75" r="3.6"/>
              <circle cx="111" cy="94" r="2.7"/>
              <circle cx="211" cy="94" r="2.7"/>
              <circle cx="160" cy="125" r="4"/>
              <circle cx="104" cy="181" r="3.2"/>
              <circle cx="246" cy="181" r="3.2"/>
            </g>
            <g className="cancer-beehive-cluster">
              {[[145,103],[151,98],[157,102],[164,98],[171,104],[151,109],[158,112],[166,110],[174,114],[145,116],[157,120],[168,121],[179,107],[139,109],[161,106],[150,124],[176,123],[183,116],[136,117],[162,93]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%4===0?1.65:1.05}/>)}
            </g>
            <text className="cancer-star-label" x="169" y="19">ι</text>
            <text className="cancer-star-label" x="169" y="72">γ</text>
            <text className="cancer-star-label" x="96" y="89">η</text>
            <text className="cancer-star-label" x="217" y="89">θ</text>
            <text className="cancer-star-label" x="169" y="137">δ</text>
            <text className="cancer-star-label" x="87" y="194">α</text>
            <text className="cancer-star-label" x="253" y="194">β</text>
            <text className="cancer-m44-label" x="180" y="111">M44</text>
          </svg>
          <strong>CANCRI · CÂNCER ♋</strong>
          <span>O caranguejo escondido no mapa das estrelas.</span>
          <div className="universe-cancer-message">
            <span className="universe-cancer-message-kicker">UM SIGNIFICADO NESTE UNIVERSO</span>
            <h3>Uma estrela entre tantas outras.</h3>
            <p>Entre bilhões de estrelas espalhadas pelo universo, esta constelação encontrou seu lugar aqui.</p>
            <p>Câncer. Um pequeno desenho no céu, mas com um significado particular neste universo.</p>
            <p>Talvez algumas coisas não precisem ser explicadas por inteiro. Basta reconhecer que existem detalhes que tornam certos lugares únicos.</p>
            <p>E agora você sabe: essa estrela nunca esteve tão sozinha quanto parecia.</p>
            <span className="universe-cancer-signoff">te amo, xuruca</span>
          </div>
        </div>}
        <div className="universe-mystery-progress" aria-label={`Etapa ${mysteryStage} de 3`}>
          {[1,2,3].map(step=><span key={step} className={step<=mysteryStage?'is-lit':''}/>)}
        </div>
        <button className="universe-mystery-next" type="button" onClick={()=>setStarOpen(false)}>Voltar ao universo</button>
      </section>
    </div>}

    {activePlanet&&<div className="universe-modal-backdrop" role="presentation" onClick={()=>setActivePlanet(null)}><section className={`universe-modal planet-tone-${activePlanet.color||'violet'}`} role="dialog" aria-modal="true" aria-label={activePlanet.name} onClick={event=>event.stopPropagation()}><button className="universe-modal-close" onClick={()=>setActivePlanet(null)} aria-label="Fechar"><X size={18}/></button><div className="universe-modal-orb"><span>{activePlanet.symbol||'✦'}</span></div><p className="universe-eyebrow">UM MUNDO PARTICULAR</p><h2>{activePlanet.name}</h2><p>{activePlanet.description||'Este planeta ainda está esperando suas primeiras lembranças.'}</p><button className="universe-create" onClick={()=>{onExplore(activePlanet);setActivePlanet(null)}}><Sparkles size={15}/> Explorar este planeta</button><button className="universe-modal-edit" onClick={()=>{onEdit(activePlanet);setActivePlanet(null)}}><Pencil size={14}/> Editar planeta</button></section></div>}
  </section>;
}

function MusicLibrary({entries,onAdd,onDelete,onEdit}) {
  const songs=entries.slice().sort((a,b)=>String(b.entry_date).localeCompare(String(a.entry_date)));
  const featured=songs[0];

  if(!songs.length) return <section className="music-library">
    <div className="music-hero-panel"><div className="music-hero-copy"><p className="eyebrow">TRILHA SONORA DA SUA HISTÓRIA</p><h2>Canções que guardam sentimentos.</h2><p>Algumas músicas parecem guardar um lugar, uma época ou uma pessoa inteira.</p><button className="primary" onClick={onAdd}><Plus size={17}/> Guardar primeira música</button></div><div className="music-record-art"><div className="music-record"><span><Music2 size={25}/></span></div></div></div>
    <div className="music-empty-note"><ListMusic size={24}/><p>Seu repertório ainda está em branco.</p><span>Guarde aqui as canções que merecem continuar fazendo parte da história.</span></div>
  </section>;

  return <section className="music-library">
    <div className="music-hero-panel"><div className="music-hero-copy"><p className="eyebrow">TRILHA SONORA DA SUA HISTÓRIA</p><h2>Canções que guardam sentimentos.</h2><p>Uma coleção de melodias, lembranças e capítulos que ganharam trilha sonora.</p><button className="primary" onClick={onAdd}><Plus size={17}/> Guardar música</button></div><div className="music-record-art"><div className="music-record"><span><Music2 size={25}/></span></div><small>{songs.length} {songs.length===1?'canção guardada':'canções guardadas'}</small></div></div>
    <div className="music-library-heading"><div><p className="eyebrow">SEU REPERTÓRIO</p><h3>Faixas da nossa história</h3></div><span>{String(songs.length).padStart(2,'0')} FAIXAS</span></div>
    {featured && <article className="music-featured"><div className="music-featured-disc"><div><Music2 size={27}/></div></div><div className="music-featured-info"><span className="music-featured-label">ADICIONADA MAIS RECENTEMENTE</span><h3>{featured.song||featured.title}</h3><p>{featured.artist||'Artista não informado'}</p>{featured.body&&<blockquote>{featured.body}</blockquote>}{featured.spotify_url&&<a className="spotify-link" href={featured.spotify_url} target="_blank" rel="noopener noreferrer">♫ Ouvir no Spotify ↗</a>}<time>{formatDate(featured.entry_date)}</time></div><div className="music-featured-actions"><button onClick={()=>onEdit(featured)} aria-label="Editar música"><Feather size={16}/></button><button onClick={()=>onDelete(featured)} aria-label="Apagar música"><Trash2 size={16}/></button></div></article>}
    <div className="music-track-list">{songs.slice(1).map((item,index)=><article className="music-track" key={item.id}><div className="music-track-number">{String(index+2).padStart(2,'0')}</div><div className="music-track-icon"><Music2 size={18}/></div><div className="music-track-info"><h4>{item.song||item.title}</h4><span>{item.artist||'Artista não informado'} · {formatDate(item.entry_date)}</span>{item.body&&<p>{item.body}</p>}{item.spotify_url&&<a className="spotify-link spotify-link-small" href={item.spotify_url} target="_blank" rel="noopener noreferrer">♫ Ouvir no Spotify ↗</a>}</div><div className="music-track-actions"><button onClick={()=>onEdit(item)} aria-label="Editar música"><Feather size={15}/></button><button onClick={()=>onDelete(item)} aria-label="Apagar música"><Trash2 size={15}/></button></div></article>)}</div>
  </section>;
}

function TimelineView({letters,memories,entries}) {
  const items=[
    ...letters.map(item=>({id:`letter-${item.id||item.number}`,date:item.date,type:'letter',label:`Carta ${String(item.number||'').padStart(3,'0')}`,title:item.title,body:item.body})),
    ...memories.map(item=>({id:`memory-${item.id}`,date:item.memory_date,type:'memory',label:'Memória',title:item.title,body:item.description,image:item.image_url,video:item.video_url,place:item.place,music:item.music})),
    ...entries.map(item=>({id:`entry-${item.id}`,date:item.entry_date,type:item.kind,label:item.kind==='workout'?'Jornada':item.kind==='music'?'Música':item.kind==='milestone'?'Conquista':'Diário',title:item.kind==='music'?(item.song||item.title):item.title,body:item.body,subtitle:item.kind==='music'?item.artist:item.kind==='workout'?[item.activity==='academia'?'Academia':item.activity==='corrida'?'Corrida':'Natação',item.duration_minutes?`${item.duration_minutes} min`:null,item.distance_km?`${item.distance_km} km`:null].filter(Boolean).join(' · '):null}))
  ].filter(item=>item.date).sort((a,b)=>String(a.date).localeCompare(String(b.date)));

  if(!items.length)return <div className="empty scrapbook-empty"><Clock3 size={30}/><p>A história ainda está esperando seus primeiros capítulos.</p><span>Cartas, memórias e registros aparecerão aqui automaticamente.</span></div>;

  return <div className="timeline-list">{items.map((item,index)=><article className={`timeline-item timeline-${item.type}`} key={item.id}><div className="timeline-rail"><span className="timeline-dot"/></div><div className="timeline-card"><div className="timeline-card-top"><span className="timeline-label">{item.label}</span><time>{formatDate(item.date)}</time></div><h3>{item.title||item.label}</h3>{item.image&&<img className="timeline-image" src={item.image} alt={item.title||'Fotografia de uma lembrança'} loading="lazy" decoding="async"/>}{item.video&&<video className="timeline-image timeline-video" src={item.video} controls playsInline preload="metadata" aria-label={`Vídeo: ${item.title||'Lembrança'}`}/>}{item.subtitle&&<p className="timeline-subtitle">{item.subtitle}</p>}{item.body&&<p className="timeline-body">{item.body}</p>}{(item.place||item.music)&&<div className="timeline-meta">{item.place&&<span><MapPin size={12}/>{item.place}</span>}{item.music&&<span><Music2 size={12}/>{item.music}</span>}</div>}</div></article>)}</div>;
}

function ArchiveNavigation({section,onNavigate,onHome}) {
  const items=[
    ['letters','Cartas',BookOpen],
    ['memories','Scrapbook',Heart],
    ['universe','Nosso Universo Particular',Orbit],
    ['diary','Diário',NotebookPen],
    ['journey','Jornada',Sprout],
    ['music','Músicas',ListMusic],
    ['calendar','Calendário',CalendarDays],
    ['stickers','Pequenas coisas',Shell],
    ['games','Jogos',Trophy],
    ['bible','Leitura bíblica',BookMarked],
    ['timeline','Nossa história',Clock3],
    ['trash','Lixeira',Trash2]
  ];

  return <nav className="archive-navigation" aria-label="Navegação do arquivo">
    <button className="nav-home" onClick={onHome}><Shell size={17}/><span>Início</span></button>
    <div className="archive-nav-items">
      {items.map(([key,label,Icon])=>(
        <button key={key} className={section===key?'archive-nav-link active':'archive-nav-link'} aria-current={section===key?'page':undefined} onClick={()=>onNavigate(key)}>
          <Icon size={16}/><span>{label}</span>
        </button>
      ))}
    </div>
  </nav>;
}

function EntryList({entries,onDelete,onEdit}) {
  if (!entries.length) return <div className="empty scrapbook-empty"><Shell size={28}/><p>Ainda não há registros por aqui.</p><span>Quando quiser, comece com uma pequena anotação.</span></div>;

  return <div className="entry-list">{entries.map(item=><article className="entry-card" key={item.id}><div className="entry-card-top"><span className="memory-date"><CalendarDays size={12}/>{formatDate(item.entry_date)}</span><div className="entry-actions"><button className="delete-entry" onClick={()=>onEdit(item)} aria-label="Editar registro"><Feather size={15}/></button><button className="delete-entry" onClick={()=>onDelete(item)} aria-label="Apagar registro"><Trash2 size={15}/></button></div></div><h3>{item.kind==='music'?(item.song||item.title):item.title}</h3>{item.kind==='music'&&item.artist&&<p className="entry-subtitle">{item.artist}</p>}{item.kind==='workout'&&<p className="entry-subtitle">{item.activity==='academia'?'Academia':item.activity==='corrida'?'Corrida':'Natação'}{item.duration_minutes?` · ${item.duration_minutes} min`:''}{item.distance_km?` · ${item.distance_km} km`:''}{item.metric?` · ${item.metric}`:''}</p>}{item.body&&<p className="entry-body">{item.body}</p>}</article>)}</div>;
}

function CalendarView({month,setMonth,entries,letters,memories}) {
  const year=month.getFullYear(), m=month.getMonth(), first=new Date(year,m,1), offset=(first.getDay()+6)%7, days=new Date(year,m+1,0).getDate();
  const todayKey=today();
  const [selectedDate,setSelectedDate]=useState(todayKey.startsWith(`${year}-${String(m+1).padStart(2,'0')}`)?todayKey:`${year}-${String(m+1).padStart(2,'0')}-01`);

  const eventList=[
    ...entries.map(x=>({date:x.entry_date,type:x.kind,title:x.title|| (x.kind==='music'?'Música guardada':x.kind==='diary'?'Registro do diário':'Atividade'),detail:x.kind==='music'?(x.artist||'Canção'):x.kind==='workout'?(x.activity==='corrida'?'Corrida':x.activity==='natação'?'Natação':'Academia'):'Diário'})),
    ...letters.filter(x=>!x.unlock_date||x.unlock_date<=todayKey).map(x=>({date:x.date,type:'letter',title:x.title||`Carta ${x.number}`,detail:`Carta nº ${String(x.number).padStart(3,'0')}`})),
    ...letters.filter(x=>x.unlock_date&&x.unlock_date>todayKey).map(x=>({date:x.unlock_date,type:'unlock',title:'Uma carta estará disponível',detail:'Abertura programada'})),
    ...memories.map(x=>({date:x.memory_date,type:'memory',title:x.title||'Lembrança',detail:x.place||'Memória'}))
  ].filter(x=>x.date);

  const marks={};
  eventList.forEach(x=>{(marks[x.date] ||= []).push(x.type)});

  const cells=[...Array(offset).fill(null),...Array.from({length:days},(_,i)=>i+1)];
  const selectedEvents=eventList.filter(x=>x.date===selectedDate);
  const prettyDate=selectedDate?new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${selectedDate}T12:00:00Z`)):'';

  const moveMonth=(delta)=>{
    const next=new Date(year,m+delta,1);
    setMonth(next);
    setSelectedDate(`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-01`);
  };

  return <div className="calendar-panel calendar-enhanced">
    <div className="calendar-heading"><button className="icon-button" onClick={()=>moveMonth(-1)} aria-label="Mês anterior"><ChevronLeft size={17}/></button><h3>{new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(month)}</h3><button className="icon-button" onClick={()=>moveMonth(1)} aria-label="Próximo mês"><ChevronRight size={17}/></button></div>
    <div className="calendar-grid">{['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d=><span className="weekday" key={d}>{d}</span>)}{cells.map((day,i)=>{if(!day)return <span key={`blank-${i}`}/>; const key=`${year}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`; const types=marks[key]||[]; return <button type="button" key={key} onClick={()=>setSelectedDate(key)} className={`calendar-day calendar-day-button ${types.length?'has-events':''} ${selectedDate===key?'selected-day':''} ${key===todayKey?'is-today':''}`} aria-label={`${day} ${types.length?`— ${types.length} registro(s)`:''}`}><b>{day}</b>{types.length>0&&<div className="calendar-dots">{types.includes('workout')&&<i className="dot workout"/>}{types.includes('diary')&&<i className="dot diary"/>}{(types.includes('letter')||types.includes('memory')||types.includes('unlock'))&&<i className="dot memory"/>}{types.includes('music')&&<i className="dot music"/>}</div>}</button>})}</div>
    <div className="calendar-legend"><span><i className="dot workout"/> Atividades</span><span><i className="dot diary"/> Diário</span><span><i className="dot memory"/> Cartas/memórias</span><span><i className="dot music"/> Música</span></div>
    <section className="calendar-day-events"><div className="calendar-events-heading"><p className="eyebrow">SEU DIA NO ARQUIVO</p><h4>{prettyDate}</h4></div>{selectedEvents.length?<div className="calendar-event-list">{selectedEvents.map((item,i)=><article className={`calendar-event-card event-${item.type}`} key={`${item.type}-${item.date}-${i}`}><span className="calendar-event-symbol">{item.type==='workout'?'✦':item.type==='music'?'♫':item.type==='diary'?'✎':item.type==='unlock'?'⌛':item.type==='memory'?'♡':'✉'}</span><div><strong>{item.title}</strong><small>{item.detail}</small></div></article>)}</div>:<p className="calendar-no-events">Nenhum registro nesta data. Um espaço em branco para uma nova lembrança. ♡</p>}</section>
    <p className="muted calendar-footnote">Seu calendário reúne automaticamente cartas, datas de abertura, memórias, músicas, diário e atividades registradas.</p>
  </div>;
}

function Header({email,onLogout,onHome}) {
  return <header className="topbar"><button className="brand" onClick={onHome}><Shell size={20}/><span>Cartas para Mariana</span></button><div className="account"><span>{email}</span><button className="icon-button" onClick={onLogout} title="Sair"><LogOut size={16}/></button></div></header>;
}

function SetupScreen() {
  return <main className="auth-shell"><div className="auth-card"><div className="brand-mark"><Shell size={25}/></div><p className="eyebrow">QUASE PRONTO</p><h1>Cartas para Mariana</h1><p className="muted center">O diário já tem sua estrutura visual. Falta conectar o banco de dados privado para ativar o login e salvar os registros.</p><div className="setup-steps"><p><b>1.</b> Criar um projeto no Supabase.</p><p><b>2.</b> Executar o arquivo <code>supabase/schema.sql</code>.</p><p><b>3.</b> Copiar a URL e a chave pública para o arquivo <code>.env</code>.</p><p><b>4.</b> Iniciar o site e cadastrar seu e-mail.</p></div><p className="tiny center">Nenhuma senha foi solicitada ou armazenada neste pacote.</p></div></main>;
}
