import React, { useState, useEffect, useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, StyleSheet, Text, View, TouchableOpacity, Alert, SafeAreaView, ScrollView, TextInput, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const CATEGORIES = [
  { id: 'physical', label: 'Physical', color: '#EF4444', icon: '💪', desc: 'Body & Health' },
  { id: 'mental', label: 'Mental', color: '#3B82F6', icon: '🧠', desc: 'Focus & Clarity' },
  { id: 'social', label: 'Social', color: '#EC4899', icon: '🤝', desc: 'Connection' },
  { id: 'creative', label: 'Creative', color: '#A855F7', icon: '🎨', desc: 'Expression' },
  { id: 'career', label: 'Career', color: '#10B981', icon: '💼', desc: 'Growth' },
];

const QUEST_LIBRARY = {
  physical: [
    { title: 'Morning Mobility Routine', xp: 30, desc: '10 min stretching/yoga' },
    { title: 'Cold Shower', xp: 25, desc: '30 seconds cold exposure' },
    { title: 'Walk 10,000 Steps', xp: 40, desc: 'Daily movement goal' },
    { title: 'Strength Training', xp: 50, desc: '30 min resistance workout' },
    { title: 'Hydration Challenge', xp: 20, desc: '3L water today' },
    { title: 'Evening Walk', xp: 30, desc: '20 min sunset walk' },
  ],
  mental: [
    { title: 'Deep Work Block', xp: 50, desc: '90 min focused work' },
    { title: 'Meditation', xp: 30, desc: '10 min mindfulness' },
    { title: 'Read 20 Pages', xp: 35, desc: 'Book learning time' },
    { title: 'Brain Dump Journal', xp: 25, desc: 'Clear mental clutter' },
    { title: 'Learn New Concept', xp: 40, desc: '30 min skill study' },
    { title: 'Digital Sunset', xp: 30, desc: 'No screens 1hr before bed' },
  ],
  social: [
    { title: 'Reach Out to Friend', xp: 25, desc: 'Check in on someone' },
    { title: 'Active Listening', xp: 30, desc: 'Full presence in conversation' },
    { title: 'Express Gratitude', xp: 20, desc: 'Thank 3 people today' },
    { title: 'Join Group Activity', xp: 40, desc: 'Community engagement' },
    { title: 'Have Deep Conversation', xp: 35, desc: 'Beyond small talk' },
  ],
  creative: [
    { title: 'Daily Sketch/Write', xp: 30, desc: '15 min creative practice' },
    { title: 'Photo Walk', xp: 35, desc: 'Capture 5 interesting shots' },
    { title: 'Idea Generation', xp: 25, desc: '10 new ideas list' },
    { title: 'Finish Creative Piece', xp: 50, desc: 'Complete something' },
    { title: 'Inspiration Hunt', xp: 20, desc: 'Collect 10 references' },
  ],
  career: [
    { title: 'Network Outreach', xp: 35, desc: 'Connect with 2 people' },
    { title: 'Skill Practice', xp: 40, desc: '30 min deliberate practice' },
    { title: 'Project Progress', xp: 45, desc: 'Move key project forward' },
    { title: 'Portfolio Update', xp: 30, desc: 'Document recent work' },
    { title: 'Strategic Planning', xp: 50, desc: 'Weekly review & plan' },
  ],
};

const FRAMEWORK = {
  phases: {
    morning: { title: 'Morning Reflection', subtitle: 'Describe your future 5 years from now', prompts: ['Describe an average Tuesday 5 years from now if nothing changes', 'Describe the Tuesday you actually want'] },
    day: { title: 'Through the Day', subtitle: 'Random reflective questions', prompts: ['What am I avoiding right now?', 'What decision am I putting off?', 'What am I pretending not to see?', 'What do I truly want?'] },
    night: { title: 'Evening Summary', subtitle: 'Two lines to close the day', prompts: ["The life I refuse to live", "The life I'm building"] }
  }
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Reflect: '🪞',
  Quests: '🗡️',
  Habits: '🔥',
  Journal: '📓',
  Settings: '⚙️',
};

const OnboardingScreen = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const steps = [
    { title: 'Welcome to Life in One Day', body: "Dan Koe's framework in one day." },
    { title: 'The Framework', body: 'Morning → Day → Night. Vision, Mission, Boss Fight, Quest.' },
    { title: 'Start Your Journey', body: 'Begin the three-phase reflection.' }
  ];
  const next = () => step < steps.length - 1 ? setStep(step + 1) : navigation.replace('MainTabs');
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>{steps[step].title}</Text>
        <Text style={s.body}>{steps[step].body}</Text>
        <TouchableOpacity style={s.btn} onPress={next}><Text style={s.btnText}>{step < 2 ? 'Next →' : 'Start'}</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const MainScreen = ({ navigation }) => {
  const [phase, setPhase] = useState('morning');
  const [responses, setResponses] = useState({});
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const data = FRAMEWORK.phases[phase];
  const submit = () => {
    if (!text.trim()) return;
    setResponses(p => ({ ...p, [phase]: [...(p[phase] || []), { text: text.trim(), prompt: data.prompts[idx] }] }));
    if (idx < data.prompts.length - 1) { setIdx(idx + 1); setText(''); }
    else { const phases = ['morning','day','night']; const ni = phases.indexOf(phase)+1; if (ni < phases.length) { setPhase(phases[ni]); setIdx(0); setText(''); } else { navigation.navigate('Journal', { responses }); } }
  };
  return (
    <SafeAreaView style={s.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>{data.title}</Text>
        <Text style={s.sub}>{data.subtitle}</Text>
        <View style={s.box}><Text style={s.prompt}>{data.prompts[idx]}</Text></View>
        <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={s.inputWrap}>
          <TextInput style={s.input} placeholder="Your answer…" placeholderTextColor="#888" value={text} onChangeText={setText} multiline onSubmitEditing={submit} />
        </KeyboardAvoidingView>
        <TouchableOpacity style={s.submit} onPress={submit}><Text style={s.submitText}>{idx < data.prompts.length-1 ? 'Next →' : 'Submit'}</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const JournalScreen = ({ route }) => {
  const { responses } = route.params || {};
  const entries = useMemo(() => Object.entries(responses || {}).flatMap(([phase, arr]) => (arr||[]).map((e,i)=>({key:phase+'-'+i, phase, ...e}))), [responses]);
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>Journal</Text>
        {entries.length===0 && <Text style={s.empty}>No entries yet. Complete a reflection to begin.</Text>}
        {entries.map(e=>(<View key={e.key} style={s.entry}><Text style={s.eh}>{e.phase}</Text><Text style={s.ep}>{e.prompt}</Text><Text style={s.et}>{e.text}</Text></View>))}
      </ScrollView>
    </SafeAreaView>
  );
};

const QuestScreen = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('physical');
  const [showCreate, setShowCreate] = useState(false);
  const [newQuest, setNewQuest] = useState({ title: '', desc: '', xp: 25 });
  const [customQuests, setCustomQuests] = useState({ physical: [], mental: [], social: [], creative: [], career: [] });
  const [completedQuests, setCompletedQuests] = useState({});

  const library = QUEST_LIBRARY[selectedCategory];
  const customs = customQuests[selectedCategory] || [];
  const allQuests = [...library, ...customs];
  const totalXP = Object.values(completedQuests).flat().reduce((a, q) => a + q.xp, 0);

  const toggle = (id) => setCompletedQuests(c => ({ ...c, [id]: !c[id] }));
  const isDone = (id) => completedQuests[id] === true;

  const addCustom = () => {
    if (!newQuest.title.trim()) return;
    const id = 'custom-' + Date.now();
    const quest = { ...newQuest, id, custom: true };
    setCustomQuests(c => ({ ...c, [selectedCategory]: [...(c[selectedCategory] || []), quest] }));
    setNewQuest({ title: '', desc: '', xp: 25 });
    setShowCreate(false);
  };

  const cat = CATEGORIES.find(c => c.id === selectedCategory);

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.headerRow}>
          <Text style={s.title}>Quest Log</Text>
          <Text style={s.xpTotal}>{totalXP} XP</Text>
        </View>
        <Text style={s.sub}>Vision: Win | Mission: 1yr | Month: Boss Fight | Day: Quest</Text>

        <View style={s.catTabs}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c.id} style={[s.catTab, selectedCategory===c.id && s.catTabActive]} onPress={() => setSelectedCategory(c.id)}>
              <Text style={[s.catIcon, {color: c.color}]}>{c.icon}</Text>
              <Text style={[s.catLabel, selectedCategory===c.id && s.catLabelActive]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.xpCard}>
          <Text style={s.xpLabel}>Total Experience</Text>
          <Text style={s.xpVal}>{totalXP} XP</Text>
          <Text style={s.xpSub}>Rank: {totalXP > 500 ? 'Master' : totalXP > 200 ? 'Adept' : 'Initiate'}</Text>
        </View>

        <View style={s.sectionHead}><Text style={s.sectionTitle}>{cat?.label} Quests</Text>
          <TouchableOpacity style={s.addBtnSmall} onPress={() => setShowCreate(true)}><Text style={s.addBtnSmallText}>+ Custom</Text></TouchableOpacity>
        </View>

        {allQuests.map(q => (
          <TouchableOpacity key={q.id} style={[s.qCard, isDone(q.id) && s.qDone]} onPress={() => toggle(q.id)}>
            <View style={{flex:1}}>
              <View style={s.qHeader}>
                <Text style={[s.qType, {color: cat?.color}]}>{q.custom ? 'Custom' : cat?.label}</Text>
                <Text style={s.qXP}>+{q.xp} XP</Text>
              </View>
              <Text style={[s.qTitle, isDone(q.id) && s.qDoneT]}>{q.title}</Text>
              {q.desc && <Text style={s.qDesc}>{q.desc}</Text>}
            </View>
            <View style={[s.chk, isDone(q.id) && s.chkOn]}>{isDone(q.id) && '✓'}</View>
          </TouchableOpacity>
        ))}

        <Modal visible={showCreate} animationType="slide" transparent={true}>
          <View style={s.modalOverlay} onPress={() => setShowCreate(false)}>
            <View style={s.modal} onPress={(e) => e.stopPropagation()}>
              <Text style={s.modalTitle}>Create Custom Quest</Text>
              <TextInput style={s.modalInput} placeholder="Quest title" value={newQuest.title} onChangeText={t => setNewQuest({...newQuest, title: t})} />
              <TextInput style={s.modalInput} placeholder="Description (optional)" value={newQuest.desc} onChangeText={t => setNewQuest({...newQuest, desc: t})} />
              <View style={s.modalRow}>
                <Text style={s.modalLabel}>XP Reward</Text>
                <TextInput style={s.modalXP} placeholder="XP" keyboardType="numeric" value={String(newQuest.xp)} onChangeText={t => setNewQuest({...newQuest, xp: parseInt(t) || 25})} />
              </View>
              <View style={s.modalBtns}>
                <TouchableOpacity style={s.modalCancel} onPress={() => setShowCreate(false)}><Text style={s.modalCancelText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={[s.modalConfirm, {backgroundColor: cat?.color}]} onPress={addCustom}><Text style={s.modalConfirmText}>Create Quest</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

const HabitScreen = () => {
  const [habits, setH] = useState([
    {id:'1',n:'Morning Deep Work',cat:'career',s:3,d:false},
    {id:'2',n:'Reflection Journaling',cat:'mental',s:1,d:false},
    {id:'3',n:'No Social Media Before Noon',cat:'mental',s:5,d:true},
    {id:'4',n:'Evening Review',cat:'mental',s:2,d:false},
  ]);
  const [showCreate, setShowCreate] = useState(false);
  const [nh, setNh] = useState({title: '', cat: 'mental'});

  const add = () => {
    if (!nh.title.trim()) return;
    setH(h => [...h, {id:Date.now().toString(), n:nh.title.trim(), cat:nh.cat, s:0, d:false}]);
    setNh({title:'', cat:'mental'});
    setShowCreate(false);
  };

  const catColors = { physical:'#EF4444', mental:'#3B82F6', social:'#EC4899', creative:'#A855F7', career:'#10B981' };

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.headerRow}><Text style={s.title}>Habit Tracker</Text>
          <TouchableOpacity style={s.addBtnSmall} onPress={() => setShowCreate(true)}><Text style={s.addBtnSmallText}>+ Add</Text></TouchableOpacity>
        </View>
        <Text style={s.sub}>Transform who you are through daily consistency.</Text>

        {habits.map(h => {
          const color = catColors[h.cat] || '#8B949E';
          const cat = CATEGORIES.find(c => c.id === h.cat);
          return (
            <TouchableOpacity key={h.id} style={s.hCard} onPress={() => setH(hs => hs.map(x => x.id===h.id ? {...x, d:!x.d, s:!x.d ? x.s+1 : Math.max(0,x.s-1)} : x))}>
              <View style={{flex:1}}>
                <View style={s.hHeader}>
                  <Text style={[s.hName, {color}]}>{h.n}</Text>
                  <Text style={[s.hCat, {color}]}>{cat?.icon} {cat?.label}</Text>
                </View>
                <Text style={s.hStreak}>🔥 {h.s} day streak</Text>
              </View>
              <View style={[s.chk, h.d && s.chkOn]}>{h.d && '✓'}</View>
            </TouchableOpacity>
          );
        })}

        <Modal visible={showCreate} animationType="slide" transparent={true}>
          <View style={s.modalOverlay} onPress={() => setShowCreate(false)}>
            <View style={s.modal} onPress={(e) => e.stopPropagation()}>
              <Text style={s.modalTitle}>New Habit</Text>
              <TextInput style={s.modalInput} placeholder="Habit name" value={nh.title} onChangeText={t => setNh({...nh, title: t})} />
              <Text style={s.modalLabel}>Category</Text>
              <View style={s.catTabs}>
                {CATEGORIES.map(c => (
                  <TouchableOpacity key={c.id} style={[s.catTab, nh.cat===c.id && s.catTabActive]} onPress={() => setNh({...nh, cat: c.id})}>
                    <Text style={{color: c.color}}>{c.icon}</Text>
                    <Text style={{color: nh.cat===c.id ? '#fff' : c.color}}>{c.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={s.modalBtns}>
                <TouchableOpacity style={s.modalCancel} onPress={() => setShowCreate(false)}><Text style={s.modalCancelText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={s.modalConfirm} onPress={add}><Text style={s.modalConfirmText}>Add Habit</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

const SettingsScreen = () => {
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>Settings</Text>
        <View style={s.setCard}><Text style={s.setLabel}>Notifications</Text>
          <TouchableOpacity style={s.setBtn} onPress={()=>Notifications.requestPermissionsAsync()}><Text style={s.setBtnT}>Request Permission</Text></TouchableOpacity></View>
        <TouchableOpacity style={s.danger} onPress={()=>Alert.alert('Reset','Cleared')}>
          <Text style={s.dangerT}>Reset All Data</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: '#161B22', borderTopColor: '#30363D', height: 70 },
      tabBarActiveTintColor: '#48C6EF',
      tabBarInactiveTintColor: '#8B949E',
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
      tabBarIconStyle: { marginBottom: 2 },
    })}
  >
    <Tab.Screen name="Reflect" component={MainScreen} options={{ tabBarLabel: 'Reflect', tabBarIcon: ({focused, color}) => <Text style={{fontSize: focused?24:22, color}}>🪞</Text> }} />
    <Tab.Screen name="Quests" component={QuestScreen} options={{ tabBarLabel: 'Quests', tabBarIcon: ({focused, color}) => <Text style={{fontSize: focused?24:22, color}}>🗡️</Text> }} />
    <Tab.Screen name="Habits" component={HabitScreen} options={{ tabBarLabel: 'Habits', tabBarIcon: ({focused, color}) => <Text style={{fontSize: focused?24:22, color}}>🔥</Text> }} />
    <Tab.Screen name="Journal" component={JournalScreen} options={{ tabBarLabel: 'Journal', tabBarIcon: ({focused, color}) => <Text style={{fontSize: focused?24:22, color}}>📓</Text> }} />
    <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Settings', tabBarIcon: ({focused, color}) => <Text style={{fontSize: focused?24:22, color}}>⚙️</Text> }} />
  </Tab.Navigator>
);

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown:false}} initialRouteName="Onboarding">
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const s = StyleSheet.create({
  screen:{flex:1,backgroundColor:'#0B0E14'},
  scroll:{flexGrow:1,padding:20,paddingBottom:40},
  title:{fontSize:26,fontWeight:'800',color:'#E6EDF3',marginBottom:8,textAlign:'center'},
  sub:{fontSize:14,color:'#8B949E',marginBottom:20,textAlign:'center',lineHeight:20},
  body:{fontSize:14,color:'#8B949E',marginBottom:20,textAlign:'center',lineHeight:22},
  btn:{backgroundColor:'#48C6EF',paddingVertical:14,paddingHorizontal:32,borderRadius:12,alignItems:'center',marginTop:8},
  btnText:{color:'#0B0E14',fontSize:17,fontWeight:'700'},

  headerRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:16},
  xpTotal:{color:'#48C6EF',fontSize:20,fontWeight:'800'},

  box:{backgroundColor:'#161B22',borderRadius:16,padding:20,marginBottom:20,borderWidth:1,borderColor:'#30363D'},
  prompt:{fontSize:16,color:'#E6EDF3',lineHeight:24},
  inputWrap:{borderWidth:1,borderColor:'#30363D',borderRadius:12,padding:14,marginBottom:20,backgroundColor:'#161B22'},
  input:{fontSize:16,color:'#E6EDF3',backgroundColor:'transparent',minHeight:100,textAlignVertical:'top'},

  submit:{backgroundColor:'#2EA043',paddingVertical:14,borderRadius:12,alignItems:'center'},
  submitText:{color:'#fff',fontSize:16,fontWeight:'600'},

  entry:{backgroundColor:'#161B22',borderRadius:12,padding:16,marginBottom:12,borderWidth:1,borderColor:'#30363D'},
  eh:{fontSize:12,fontWeight:'600',color:'#48C6EF',textTransform:'capitalize',marginBottom:4},
  ep:{fontSize:13,color:'#8B949E',marginBottom:6,fontStyle:'italic'},
  et:{fontSize:15,color:'#E6EDF3',lineHeight:22},
  empty:{color:'#8B949E',textAlign:'center',fontSize:15,marginTop:40},

  // Quest categories
  catTabs:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:16},
  catTab:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:14,paddingVertical:8,borderRadius:20,borderWidth:1,borderColor:'#30363D',backgroundColor:'#161B22'},
  catTabActive:{backgroundColor:'#1F2937',borderColor:'transparent'},
  catIcon:{fontSize:16},
  catLabel:{fontSize:13,fontWeight:'600',color:'#8B949E'},
  catLabelActive:{color:'#fff'},

  xpCard:{backgroundColor:'#161B22',padding:20,borderRadius:16,alignItems:'center',marginBottom:20,borderWidth:1,borderColor:'#30363D'},
  xpLabel:{color:'#8B949E',fontSize:12,textTransform:'uppercase',letterSpacing:1},
  xpVal:{color:'#48C6EF',fontSize:32,fontWeight:'800',marginVertical:4},
  xpSub:{color:'#E6EDF3',fontSize:14,fontWeight:'600'},

  sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12,marginTop:8},
  sectionTitle:{fontSize:16,fontWeight:'700',color:'#E6EDF3'},
  addBtnSmall:{backgroundColor:'#30363D',paddingHorizontal:12,paddingVertical:6,borderRadius:8},
  addBtnSmallText:{color:'#48C6EF',fontSize:12,fontWeight:'600'},

  qCard:{backgroundColor:'#161B22',padding:16,borderRadius:12,marginBottom:12,flexDirection:'row',alignItems:'flex-start',borderWidth:1,borderColor:'#30363D'},
  qDone:{opacity:0.5,borderColor:'#238636'},
  qHeader:{flexDirection:'row',justifyContent:'space-between',marginBottom:6},
  qType:{fontSize:11,fontWeight:'600',textTransform:'uppercase'},
  qXP:{fontSize:12,fontWeight:'700',color:'#48C6EF'},
  qTitle:{color:'#E6EDF3',fontSize:15,fontWeight:'600',marginBottom:4},
  qDoneT:{textDecorationLine:'line-through',color:'#8B949E'},
  qDesc:{fontSize:13,color:'#8B949E'},
  chk:{width:26,height:26,borderRadius:8,borderWidth:2,borderColor:'#8B949E',justifyContent:'center',alignItems:'center',marginLeft:12,marginTop:2},
  chkOn:{backgroundColor:'#238636',borderColor:'#238636'},

  // Habits
  hCard:{backgroundColor:'#161B22',padding:16,borderRadius:12,marginBottom:10,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#30363D'},
  hHeader:{flexDirection:'row',justifyContent:'space-between',marginBottom:4},
  hName:{fontSize:16,fontWeight:'600'},
  hCat:{fontSize:12,fontWeight:'600'},
  hStreak:{fontSize:13,color:'#8B949E'},

  // Modal
  modalOverlay:{flex:1,backgroundColor:'rgba(0,0,0,0.7)',justifyContent:'center',padding:20},
  modal:{backgroundColor:'#161B22',borderRadius:16,padding:20,width:'100%',maxHeight:'80%',borderWidth:1,borderColor:'#30363D'},
  modalTitle:{fontSize:20,fontWeight:'700',color:'#E6EDF3',marginBottom:16,textAlign:'center'},
  modalInput:{backgroundColor:'#0B0E14',borderRadius:8,padding:14,color:'#E6EDF3',borderWidth:1,borderColor:'#30363D',marginBottom:12,fontSize:16},
  modalRow:{flexDirection:'row',gap:12,marginBottom:16},
  modalLabel:{fontSize:14,color:'#8B949E',marginBottom:6},
  modalXP:{flex:1,backgroundColor:'#0B0E14',borderRadius:8,padding:14,color:'#E6EDF3',borderWidth:1,borderColor:'#30363D',fontSize:16,keyboardType:'numeric'},
  modalBtns:{flexDirection:'row',gap:12,marginTop:8},
  modalCancel:{flex:1,backgroundColor:'#30363D',paddingVertical:12,borderRadius:8,alignItems:'center'},
  modalCancelText:{color:'#8B949E',fontWeight:'600'},
  modalConfirm:{flex:1,paddingVertical:12,borderRadius:8,alignItems:'center'},
  modalConfirmText:{color:'#0B0E14',fontWeight:'700'},

  // Settings
  setCard:{backgroundColor:'#161B22',borderRadius:12,padding:16,marginBottom:12,borderWidth:1,borderColor:'#30363D'},
  setLabel:{fontSize:14,color:'#8B949E',marginBottom:4},
  setBtn:{backgroundColor:'#30363D',borderRadius:8,paddingVertical:10,paddingHorizontal:16,alignItems:'center'},
  setBtnT:{color:'#48C6EF',fontWeight:'600'},
  danger:{marginTop:24,alignItems:'center'},
  dangerT:{color:'#F85149',fontSize:15,fontWeight:'600'},
});