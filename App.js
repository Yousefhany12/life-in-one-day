import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, StyleSheet, Text, View, TouchableOpacity, Alert, SafeAreaView, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const FRAMEWORK = {
  phases: {
    morning: { title: 'Morning Reflection', subtitle: 'Describe your future 5 years from now', prompts: ['Describe an average Tuesday 5 years from now if nothing changes', 'Describe the Tuesday you actually want'] },
    day: { title: 'Through the Day', subtitle: 'Random reflective questions', prompts: ['What am I avoiding right now?', 'What decision am I putting off?', 'What am I pretending not to see?', 'What do I truly want?'] },
    night: { title: 'Evening Summary', subtitle: 'Two lines to close the day', prompts: ["The life I refuse to live", "The life I'm building"] }
  }
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
        <Text style={s.h1}>{data.title}</Text>
        <Text style={s.h2}>{data.subtitle}</Text>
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
  const entries = Object.entries(responses || {}).flatMap(([phase, arr]) => (arr||[]).map((e,i)=>({key:phase+'-'+i, phase, ...e})));
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>Journal</Text>
        {entries.length===0 && <Text style={s.empty}>No entries yet.</Text>}
        {entries.map(e=>(<View key={e.key} style={s.entry}><Text style={s.eh}>{e.phase}</Text><Text style={s.ep}>{e.prompt}</Text><Text style={s.et}>{e.text}</Text></View>))}
      </ScrollView>
    </SafeAreaView>
  );
};

const QuestScreen = () => {
  const [quests, setQ] = useState([
    {id:'1', title:'Complete Morning Reflection', type:'Daily Quest', xp:50, done:false},
    {id:'2', title:'Answer 3 Day Alarms', type:'Daily Quest', xp:30, done:false},
    {id:'3', title:'Write Evening Summary', type:'Daily Quest', xp:50, done:false},
    {id:'4', title:'Define Your 1-Year Mission', type:'Boss Fight', xp:200, done:false},
    {id:'5', title:'Break Down 1-Month Milestones', type:'Boss Fight', xp:150, done:false}
  ]);
  const total = quests.filter(x=>x.done).reduce((a,b)=>a+b.xp,0);
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>Quest Log</Text>
        <View style={s.xpCard}><Text style={s.xpLabel}>Total XP</Text><Text style={s.xpVal}>{total} XP</Text><Text style={s.xpSub}>Rank: {total>300?'Master':total>100?'Adept':'Initiate'}</Text></View>
        {quests.map(q=>(<TouchableOpacity key={q.id} style={[s.qCard, q.done&&s.qDone]} onPress={()=>setQ(qu=>qu.map(x=>x.id===q.id?{...x,done:!x.done}:x))}><View style={{flex:1}}><Text style={s.qType}>{q.type}</Text><Text style={[s.qTitle, q.done&&s.qDoneT]}>{q.title}</Text></View><View style={[s.chk, q.done&&s.chkOn]}>{q.done&&'✓'}</View></TouchableOpacity>))}
      </ScrollView>
    </SafeAreaView>
  );
};

const HabitScreen = () => {
  const [habits, setH] = useState([{id:'1',n:'Morning Deep Work',s:3,d:false},{id:'2',n:'Reflection Journaling',s:1,d:false},{id:'3',n:'No Social Media Before Noon',s:5,d:true},{id:'4',n:'Evening Review',s:2,d:false}]);
  const [nh, setNh] = useState('');
  const add = ()=>{ if(!nh.trim()) return; setH(h=>[...h,{id:Date.now().toString(),n:nh.trim(),s:0,d:false}]); setNh(''); };
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>Habit Tracker</Text>
        <View style={s.addRow}><TextInput style={s.hIn} placeholder="New habit…" value={nh} onChangeText={setNh}/><TouchableOpacity style={s.addBtn} onPress={add}><Text style={s.addBtnT}>Add</Text></TouchableOpacity></View>
        {habits.map(h=>(<TouchableOpacity key={h.id} style={s.hCard} onPress={()=>setH(hs=>hs.map(x=>x.id===h.id?{...x,d:!x.d,s:!x.d?x.s+1:Math.max(0,x.s-1)}:x))}><Text style={s.hName}>{h.n}</Text><Text style={s.hStreak}>🔥 {h.s} streak</Text><View style={[s.chk, h.d&&s.chkOn]}>{h.d&&'✓'}</View></TouchableOpacity>))}
      </ScrollView>
    </SafeAreaView>
  );
};

const SettingsScreen = () => {
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>Settings</Text>
        <View style={s.setCard}><Text style={s.setLabel}>Notifications</Text><TouchableOpacity style={s.setBtn} onPress={()=>Notifications.requestPermissionsAsync()}><Text style={s.setBtnT}>Request Permission</Text></TouchableOpacity></View>
        <TouchableOpacity style={s.danger} onPress={()=>Alert.alert('Reset','Cleared')}>
          <Text style={s.dangerT}>Reset All Data</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const MainTabs = () => (
  <Tab.Navigator screenOptions={{headerShown:false, tabBarStyle:{backgroundColor:'#161B22',borderTopColor:'#30363D'}, tabBarActiveTintColor:'#48C6EF', tabBarInactiveTintColor:'#8B949E'}}>
    <Tab.Screen name="Reflect" component={MainScreen} />
    <Tab.Screen name="Quests" component={QuestScreen} />
    <Tab.Screen name="Habits" component={HabitScreen} />
    <Tab.Screen name="Journal" component={JournalScreen} />
    <Tab.Screen name="Settings" component={SettingsScreen} />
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
  scroll:{flexGrow:1,padding:24},
  title:{fontSize:28,fontWeight:'800',color:'#E6EDF3',marginBottom:12,textAlign:'center'},
  body:{fontSize:15,color:'#8B949E',marginBottom:20,textAlign:'center',lineHeight:22},
  btn:{backgroundColor:'#48C6EF',paddingVertical:14,paddingHorizontal:32,borderRadius:12,alignItems:'center'},
  btnText:{color:'#0B0E14',fontSize:18,fontWeight:'700'},
  h1:{fontSize:22,fontWeight:'700',color:'#E6EDF3',marginBottom:8},
  h2:{fontSize:15,color:'#8B949E',marginBottom:24},
  box:{backgroundColor:'#161B22',borderRadius:16,padding:20,marginBottom:20,borderWidth:1,borderColor:'#30363D'},
  prompt:{fontSize:16,color:'#E6EDF3',lineHeight:24},
  inputWrap:{borderWidth:1,borderColor:'#30363D',borderRadius:12,padding:14,marginBottom:20,backgroundColor:'#161B22'},
  input:{fontSize:16,color:'#E6EDF3',backgroundColor:'transparent',minHeight:100,textAlignVertical:'top'},
  submit:{backgroundColor:'#2EA043',paddingVertical:14,borderRadius:12,alignItems:'center'},
  submitText:{color:'#fff',fontSize:16,fontWeight:'600'},
  entry:{backgroundColor:'#161B22',borderRadius:12,padding:16,marginBottom:12,borderWidth:1,borderColor:'#30363D'},
  eh:{fontSize:13,fontWeight:'600',color:'#48C6EF',textTransform:'capitalize',marginBottom:4},
  ep:{fontSize:14,color:'#8B949E',marginBottom:8,fontStyle:'italic'},
  et:{fontSize:15,color:'#E6EDF3',lineHeight:22},
  empty:{color:'#8B949E',textAlign:'center',fontSize:15,marginTop:40},
  xpCard:{backgroundColor:'#161B22',padding:20,borderRadius:16,alignItems:'center',marginBottom:20,borderWidth:1,borderColor:'#30363D'},
  xpLabel:{color:'#8B949E',fontSize:13,textTransform:'uppercase',letterSpacing:1},
  xpVal:{color:'#48C6EF',fontSize:32,fontWeight:'800',marginVertical:4},
  xpSub:{color:'#E6EDF3',fontSize:14,fontWeight:'600'},
  qCard:{backgroundColor:'#161B22',padding:16,borderRadius:12,marginBottom:12,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#30363D'},
  qDone:{opacity:0.6,borderColor:'#238636'},
  qType:{color:'#8B949E',fontSize:12,fontWeight:'600',textTransform:'uppercase'},
  qTitle:{color:'#E6EDF3',fontSize:15,fontWeight:'600',marginTop:4},
  qDoneT:{textDecorationLine:'line-through'},
  chk:{width:24,height:24,borderRadius:6,borderWidth:2,borderColor:'#8B949E',justifyContent:'center',alignItems:'center',marginLeft:12},
  chkOn:{backgroundColor:'#238636',borderColor:'#238636'},
  addRow:{flexDirection:'row',marginBottom:16},
  hIn:{flex:1,backgroundColor:'#161B22',borderRadius:8,paddingHorizontal:16,color:'#E6EDF3',borderWidth:1,borderColor:'#30363D',marginRight:10},
  addBtn:{backgroundColor:'#48C6EF',paddingHorizontal:16,justifyContent:'center',borderRadius:8},
  addBtnT:{color:'#0B0E14',fontWeight:'700'},
  hCard:{backgroundColor:'#161B22',padding:16,borderRadius:12,marginBottom:12,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#30363D'},
  hName:{color:'#E6EDF3',fontSize:16,fontWeight:'600'},
  hStreak:{color:'#8B949E',fontSize:13,marginTop:4},
  setCard:{backgroundColor:'#161B22',borderRadius:12,padding:16,marginBottom:12,borderWidth:1,borderColor:'#30363D'},
  setLabel:{fontSize:14,color:'#8B949E',marginBottom:4},
  setBtn:{backgroundColor:'#30363D',borderRadius:8,paddingVertical:10,paddingHorizontal:16,alignItems:'center'},
  setBtnT:{color:'#48C6EF',fontWeight:'600'},
  danger:{marginTop:24,alignItems:'center'},
  dangerT:{color:'#F85149',fontSize:15,fontWeight:'600'}
});