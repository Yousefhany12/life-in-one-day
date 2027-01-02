import React, { useState, useEffect, useMemo, useCallback, createContext, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, StyleSheet, Text, View, TouchableOpacity, Alert, SafeAreaView, ScrollView, TextInput, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true }),
});

const ReflectionContext = createContext();
const QuestContext = createContext();
const HabitContext = createContext();

const AppearanceContext = createContext();

const DEFAULT_APPEARANCE = {
  theme: 'dark',
  accentColor: '#48C6EF',
  fontScale: 1,
  showStats: true,
};

const NOTIFICATION_TIMES = {
  morning: { hour: 7, minute: 0 },
  day: [ { hour: 10, minute: 0 }, { hour: 14, minute: 0 }, { hour: 18, minute: 0 } ],
  night: { hour: 21, minute: 0 },
};

const CATEGORIES = [
  { id: 'physical', label: 'Physical', color: '#EF4444', icon: '💪', desc: 'Body & Health' },
  { id: 'mental', label: 'Mental', color: '#3B82F6', icon: '🧠', desc: 'Focus & Clarity' },
  { id: 'social', label: 'Social', color: '#EC4899', icon: '🤝', desc: 'Connection' },
  { id: 'creative', label: 'Creative', color: '#A855F7', icon: '🎨', desc: 'Expression' },
  { id: 'career', label: 'Career', color: '#10B981', icon: '💼', desc: 'Growth' },
];

const QUEST_LIBRARY = {
  physical: [
    { id: 'lib-phys-1', title: 'Morning Mobility Routine', xp: 30, desc: '10 min stretching/yoga' },
    { id: 'lib-phys-2', title: 'Cold Shower', xp: 25, desc: '30 seconds cold exposure' },
    { id: 'lib-phys-3', title: 'Walk 10,000 Steps', xp: 40, desc: 'Daily movement goal' },
    { id: 'lib-phys-4', title: 'Strength Training', xp: 50, desc: '30 min resistance workout' },
    { id: 'lib-phys-5', title: 'Hydration Challenge', xp: 20, desc: '3L water today' },
    { id: 'lib-phys-6', title: 'Evening Walk', xp: 30, desc: '20 min sunset walk' },
  ],
  mental: [
    { id: 'lib-mental-1', title: 'Deep Work Block', xp: 50, desc: '90 min focused work' },
    { id: 'lib-mental-2', title: 'Meditation', xp: 30, desc: '10 min mindfulness' },
    { id: 'lib-mental-3', title: 'Read 20 Pages', xp: 35, desc: 'Book learning time' },
    { id: 'lib-mental-4', title: 'Brain Dump Journal', xp: 25, desc: 'Clear mental clutter' },
    { id: 'lib-mental-5', title: 'Learn New Concept', xp: 40, desc: '30 min skill study' },
    { id: 'lib-mental-6', title: 'Digital Sunset', xp: 30, desc: 'No screens 1hr before bed' },
  ],
  social: [
    { id: 'lib-social-1', title: 'Reach Out to Friend', xp: 25, desc: 'Check in on someone' },
    { id: 'lib-social-2', title: 'Active Listening', xp: 30, desc: 'Full presence in conversation' },
    { id: 'lib-social-3', title: 'Express Gratitude', xp: 20, desc: 'Thank 3 people today' },
    { id: 'lib-social-4', title: 'Join Group Activity', xp: 40, desc: 'Community engagement' },
    { id: 'lib-social-5', title: 'Have Deep Conversation', xp: 35, desc: 'Beyond small talk' },
  ],
  creative: [
    { id: 'lib-creative-1', title: 'Daily Sketch/Write', xp: 30, desc: '15 min creative practice' },
    { id: 'lib-creative-2', title: 'Photo Walk', xp: 35, desc: 'Capture 5 interesting shots' },
    { id: 'lib-creative-3', title: 'Idea Generation', xp: 25, desc: '10 new ideas list' },
    { id: 'lib-creative-4', title: 'Finish Creative Piece', xp: 50, desc: 'Complete something' },
    { id: 'lib-creative-5', title: 'Inspiration Hunt', xp: 20, desc: 'Collect 10 references' },
  ],
  career: [
    { id: 'lib-career-1', title: 'Network Outreach', xp: 35, desc: 'Connect with 2 people' },
    { id: 'lib-career-2', title: 'Skill Practice', xp: 40, desc: '30 min deliberate practice' },
    { id: 'lib-career-3', title: 'Project Progress', xp: 45, desc: 'Move key project forward' },
    { id: 'lib-career-4', title: 'Portfolio Update', xp: 30, desc: 'Document recent work' },
    { id: 'lib-career-5', title: 'Strategic Planning', xp: 50, desc: 'Weekly review & plan' },
  ],
};

const FRAMEWORK = {
  phases: {
    morning: {
      title: 'Morning Reflection',
      subtitle: 'Define your trajectory',
      prompts: [
        {
          q: 'Describe an average Tuesday 5 years from now if nothing changes',
          example: 'I wake up tired, check phone immediately, rush to job I don\'t like, eat poorly, scroll till midnight, feel stuck.',
          hint: 'Be brutally honest. Where does the current path lead?'
        },
        {
          q: 'Describe the Tuesday you actually want',
          example: 'I wake at 6am refreshed, move my body, deep work on meaningful project, nourishing meals, time with people I love, creative evening, proud of my day.',
          hint: 'Dream specifically. What does aligned look like?'
        }
      ]
    },
    day: {
      title: 'Through the Day',
      subtitle: 'Stay aware',
      prompts: [
        {
          q: 'What am I avoiding right now?',
          example: 'That difficult conversation. The project I\'m scared to start. The habit I know I need.',
          hint: 'Name the resistance. It loses power when seen.'
        },
        {
          q: 'What decision am I putting off?',
          example: 'Quitting the toxic job. Setting the boundary. Investing in the course.',
          hint: 'Indecision is a decision. What\'s the cost of waiting?'
        },
        {
          q: 'What am I pretending not to see?',
          example: 'My health declining. The relationship drifting. The skill gap widening.',
          hint: 'Truth hurts once. Avoidance hurts forever.'
        },
        {
          q: 'What do I truly want?',
          example: 'Not the title. The autonomy. Not the money. The freedom. Not the praise. The mastery.',
          hint: 'Strip away shoulds. What remains?'
        }
      ]
    },
    night: {
      title: 'Evening Summary',
      subtitle: 'Close the loop',
      prompts: [
        {
          q: 'The life I refuse to live',
          example: 'One of quiet desperation. Of settling. Of letting fear write my story. Of dying with my music still in me.',
          hint: 'Draw your line in the sand.'
        },
        {
          q: 'The life I\'m building',
          example: 'One of intention. Where I choose my hard. Where I show up for myself. Where my actions match my values.',
          hint: 'Name the path you\'re walking.'
        }
      ]
    }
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

const OnboardingScreen = ({ navigation, $theme }) => {
  const [step, setStep] = useState(0);
  const steps = [
    {
      icon: '🌅',
      title: 'Life in One Day',
      body: "Dan Koe's framework to fix your entire life in one day.\n\nThree phases. One journal. Your new operating system."
    },
    {
      icon: '📋',
      title: 'The Three Phases',
      body: '🌅 Morning — Define your trajectory\n☀️ Day — Stay aware with check-ins\n🌙 Night — Close the loop'
    },
    {
      icon: '🗡️',
      title: 'Gamified Growth',
      body: 'Vision = How you win\nMission = 1-year goal\nBoss Fight = 1-month sprint\nQuest = Daily action'
    },
    {
      icon: '🚀',
      title: 'Ready to Begin?',
      body: 'Your first reflection starts now.\n\nTap Start to begin the Morning phase.'
    }
  ];
  const next = () => step < steps.length - 1 ? setStep(step + 1) : navigation.replace('MainTabs');
  const progress = ((step + 1) / steps.length) * 100;

  const bgColor = $theme?.bgColor || '#0B0E14';
  const textColor = $theme?.textColor || '#E6EDF3';
  const cardColor = $theme?.cardColor || '#161B22';
  const borderColor = $theme?.borderColor || '#30363D';
  const mutedColor = $theme?.mutedColor || '#8B949E';
  const accent = $theme?.accent || '#48C6EF';

  return (
    <SafeAreaView style={[s.screen, {backgroundColor: bgColor}]}>
      <StatusBar style={$theme?.theme === 'light' ? 'dark' : 'light'} />
      <View style={s.onboardContainer}>
        {/* Progress indicator */}
        <View style={s.onboardProgressWrap}>
          <View style={s.onboardProgressBar}>
            <View style={[s.onboardProgressFill, {width: `${progress}%`, backgroundColor: accent}]} />
          </View>
          <View style={s.onboardDots}>
            {steps.map((_, i) => (
              <View key={i} style={[s.onboardDot, i <= step && s.onboardDotActive, {backgroundColor: i <= step ? accent : borderColor}]} />
            ))}
          </View>
        </View>

        <ScrollView contentContainerStyle={s.onboardScroll} showsVerticalScrollIndicator={false}>
          <View style={[s.onboardCard, {backgroundColor: cardColor, borderColor: borderColor}]}>
            <Text style={s.onboardIcon}>{steps[step].icon}</Text>
            <Text style={[s.onboardTitle, { color: textColor}]}>{steps[step].title}</Text>
            <Text style={[s.onboardBody, { color: mutedColor}]}>{steps[step].body}</Text>
          </View>
        </ScrollView>

        <View style={s.onboardBottom}>
          <TouchableOpacity style={[s.btn, step > 0 && s.btnSecondary, {backgroundColor: cardColor, borderColor: borderColor}]} onPress={() => step > 0 && setStep(step - 1)} disabled={step === 0}>
            <Text style={[s.btnText, step > 0 && s.btnTextSecondary, { color: mutedColor}]}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.btn, step === steps.length - 1 && s.btnPrimary, {backgroundColor: accent}]} onPress={next}>
            <Text style={s.btnText}>{step < steps.length - 1 ? 'Next →' : 'Start Journey'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const MainScreen = ({ navigation, $theme }) => {
  const { responses, setResponses } = useContext(ReflectionContext);
  const [phase, setPhase] = useState('morning');
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [showExample, setShowExample] = useState(false);
  const data = FRAMEWORK.phases[phase];
  const prompt = data.prompts[idx];
  const progress = ((idx + 1) / data.prompts.length) * 100;
  const overallProgress = (['morning','day','night'].indexOf(phase) * 100 / 3) + (progress / 3);

  const bgColor = $theme?.bgColor || '#0B0E14';
  const textColor = $theme?.textColor || '#E6EDF3';
  const cardColor = $theme?.cardColor || '#161B22';
  const borderColor = $theme?.borderColor || '#30363D';
  const mutedColor = $theme?.mutedColor || '#8B949E';
  const accent = $theme?.accent || '#48C6EF';
  const fontScale = $theme?.fontScale || 1;

  const scheduleNotifications = useCallback(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;

    // Morning notification
    await Notifications.scheduleNotificationAsync({
      content: { title: "🌅 Morning Reflection", body: "Define your trajectory for today", sound: true },
      trigger: { hour: 7, minute: 0, repeats: true }
    });

    // Day notifications (3x)
    NOTIFICATION_TIMES.day.forEach(async (t, i) => {
      const prompts = FRAMEWORK.phases.day.prompts;
      await Notifications.scheduleNotificationAsync({
        content: { title: `☀️ Check-in ${i+1}`, body: prompts[i]?.q || "What am I avoiding right now?", sound: true },
        trigger: { hour: t.hour, minute: t.minute, repeats: true }
      });
    });

    // Night notification
    await Notifications.scheduleNotificationAsync({
      content: { title: "🌙 Evening Summary", body: "Close the loop on your day", sound: true },
      trigger: { hour: 21, minute: 0, repeats: true }
    });
  }, []);

  useEffect(() => {
    scheduleNotifications();
  }, [scheduleNotifications]);

  const submit = () => {
    if (!text.trim()) return;
    setResponses(p => ({ ...p, [phase]: [...(p[phase] || []), { text: text.trim(), prompt: prompt.q }] }));
    if (idx < data.prompts.length - 1) { setIdx(idx + 1); setText(''); setShowExample(false); }
    else {
      const phases = ['morning','day','night'];
      const ni = phases.indexOf(phase)+1;
      if (ni < phases.length) { setPhase(phases[ni]); setIdx(0); setText(''); setShowExample(false); }
      else { navigation.navigate('Journal'); }
    }
  };

  const phaseColors = { morning: '#F59E0B', day: '#3B82F6', night: '#8B5CF6' };
  const phaseColor = phaseColors[phase];

  return (
    <SafeAreaView style={[s.screen, {backgroundColor: bgColor}]}>
      <StatusBar style={$theme?.theme === 'light' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Phase Header with Progress */}
        <View style={s.phaseHeader}>
          <View style={[s.phaseBadge, {backgroundColor: phaseColor}]}>
            <Text style={s.phaseIcon}>{phase === 'morning' ? '🌅' : phase === 'day' ? '☀️' : '🌙'}</Text>
          </View>
          <View style={s.phaseInfo}>
            <Text style={s.phaseLabel}>Phase {['morning','day','night'].indexOf(phase)+1} of 3</Text>
            <Text style={s.phaseTitle}>{data.title}</Text>
            <Text style={s.phaseSub}>{data.subtitle}</Text>
          </View>
        </View>

        {/* Progress Bars */}
        <View style={s.progressWrap}>
          <View style={s.progressBar}>
            <View style={[s.progressFill, {width: `${progress}%`, backgroundColor: phaseColor}]} />
          </View>
          <View style={[s.progressBar, {marginTop: 6}]}>
            <View style={[s.progressFill, {width: `${overallProgress}%`, backgroundColor: '#48C6EF'}]} />
          </View>
          <View style={s.progressLabels}>
            <Text style={s.progressLabel}>{Math.round(progress)}% Phase</Text>
            <Text style={s.progressLabel}>{Math.round(overallProgress)}% Total</Text>
          </View>
        </View>

        {/* Prompt Card */}
        <View style={[s.promptCard, {borderLeftColor: phaseColor}]}>
          <Text style={[s.promptNumber, { color: phaseColor}]}>Prompt {idx + 1} of {data.prompts.length}</Text>
          <Text style={s.promptQuestion}>{prompt.q}</Text>

          {showExample && (
            <View style={s.exampleWrap}>
              <Text style={s.exampleLabel}>Example</Text>
              <Text style={s.exampleText}>{prompt.example}</Text>
            </View>
          )}

          <View style={s.hintWrap}>
            <Text style={s.hintText}>💡 {prompt.hint}</Text>
            <TouchableOpacity style={s.exampleBtn} onPress={() => setShowExample(!showExample)}>
              <Text style={s.exampleBtnText}>{showExample ? 'Hide example' : 'Show example'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Input */}
        <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={s.inputWrap}>
          <TextInput
            style={s.input}
            placeholder="Write your answer…"
            placeholderTextColor="#555"
            value={text}
            onChangeText={setText}
            multiline
            onSubmitEditing={submit}
            autoFocus
          />
        </KeyboardAvoidingView>

        {/* Action Buttons */}
        <View style={s.actionRow}>
          {idx > 0 && (
            <TouchableOpacity style={s.backBtn} onPress={() => { setIdx(idx - 1); setText(responses[phase]?.[idx-1]?.text || ''); setShowExample(false); }}>
              <Text style={s.backBtnText}>← Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[s.submitBtn, {backgroundColor: phaseColor}]} onPress={submit} disabled={!text.trim()}>
            <Text style={s.submitBtnText}>{idx < data.prompts.length - 1 ? 'Next →' : 'Complete Reflection'}</Text>
          </TouchableOpacity>
        </View>

        {/* Phase Navigation */}
        <View style={s.phaseNav}>
          {['morning','day','night'].map((p, i) => (
            <TouchableOpacity key={p} style={[s.phaseDot, phase === p && s.phaseDotActive, i < ['morning','day','night'].indexOf(phase) && s.phaseDotDone]} onPress={() => {
              if (i <= ['morning','day','night'].indexOf(phase)) { setPhase(p); setIdx(0); setText(''); }
            }}>
              <Text style={[s.phaseDotLabel, phase === p && s.phaseDotLabelActive]}>{p === 'morning' ? '🌅' : p === 'day' ? '☀️' : '🌙'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const JournalScreen = ({ $theme }) => {
  const { responses } = useContext(ReflectionContext);
  const entries = useMemo(() => Object.entries(responses || {}).flatMap(([phase, arr]) => (arr||[]).map((e,i)=>({key:phase+'-'+i, phase, ...e}))), [responses]);
  const bgColor = $theme?.bgColor || '#0B0E14';
  const textColor = $theme?.textColor || '#E6EDF3';
  const cardColor = $theme?.cardColor || '#161B22';
  const borderColor = $theme?.borderColor || '#30363D';
  const mutedColor = $theme?.mutedColor || '#8B949E';
  const accent = $theme?.accent || '#48C6EF';
  const fontScale = $theme?.fontScale || 1;
  return (
    <SafeAreaView style={[s.screen, {backgroundColor: bgColor}]}>
      <StatusBar style={$theme?.theme === 'light' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={[s.title, { color: textColor }]}>Journal</Text>
        {entries.length===0 && <Text style={[s.empty, { color: mutedColor}]}>No entries yet. Complete a reflection to begin.</Text>}
        {entries.map(e => {
          const ehStyle = [s.eh, { color: accent }];
          const epStyle = [s.ep, { color: mutedColor }];
          const etStyle = [s.et, { color: textColor }];
          return (
            <View key={e.key} style={[s.entry, {backgroundColor: cardColor, borderColor: borderColor}]}>
              <Text style={ehStyle}>{e.phase}</Text>
              <Text style={epStyle}>{e.prompt}</Text>
              <Text style={etStyle}>{e.text}</Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const QuestScreen = ({ navigation, $theme }) => {
  const [selectedCategory, setSelectedCategory] = useState('physical');
  const [showCreate, setShowCreate] = useState(false);
  const [newQuest, setNewQuest] = useState({ title: '', desc: '', xp: 25 });
  const { customQuests, setCustomQuests, completedQuests, setCompletedQuests } = useContext(QuestContext);

  const bgColor = $theme?.bgColor || '#0B0E14';
  const textColor = $theme?.textColor || '#E6EDF3';
  const cardColor = $theme?.cardColor || '#161B22';
  const borderColor = $theme?.borderColor || '#30363D';
  const mutedColor = $theme?.mutedColor || '#8B949E';
  const accent = $theme?.accent || '#48C6EF';
  const fontScale = $theme?.fontScale || 1;

  const library = QUEST_LIBRARY[selectedCategory];
  const customs = customQuests[selectedCategory] || [];
  const allQuests = [...library, ...customs];
  const totalXP = Object.values(completedQuests).flat().reduce((a, q) => a + (q.xp || 0), 0);

  const toggle = (quest) => {
    const id = quest.id;
    const isCompleted = completedQuests[id] !== undefined;
    if (isCompleted) {
      setCompletedQuests(c => { const n = {...c}; delete n[id]; return n; });
    } else {
      setCompletedQuests(c => ({ ...c, [id]: { ...quest, completedAt: Date.now() } }));
    }
  };
  const isDone = (id) => completedQuests[id] !== undefined;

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
    <SafeAreaView style={[s.screen, {backgroundColor: bgColor}]}>
      <StatusBar style={$theme?.theme === 'light' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.headerRow}>
          <Text style={[s.title, { color: textColor}]}>Quest Log</Text>
          <Text style={[s.xpTotal, { color: accent}]}>{totalXP} XP</Text>
        </View>
        <Text style={[s.sub, { color: mutedColor}]}>Vision: Win | Mission: 1yr | Month: Boss Fight | Day: Quest</Text>

        <View style={s.catTabs}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c.id} style={[s.catTab, selectedCategory===c.id && s.catTabActive]} onPress={() => setSelectedCategory(c.id)}>
              <Text style={[s.catIcon, { color: c.color}]}>{c.icon}</Text>
              <Text style={[s.catLabel, selectedCategory===c.id && s.catLabelActive]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[s.xpCard, {backgroundColor: cardColor, borderColor: borderColor}]}>
          <Text style={[s.xpLabel, { color: mutedColor}]}>Total Experience</Text>
          <Text style={[s.xpVal, { color: accent}]}>{totalXP} XP</Text>
          <Text style={[s.xpSub, { color: textColor}]}>Rank: {totalXP > 500 ? 'Master' : totalXP > 200 ? 'Adept' : 'Initiate'}</Text>
        </View>

        <View style={s.sectionHead}><Text style={[s.sectionTitle, { color: textColor}]}>{cat?.label} Quests</Text>
          <TouchableOpacity style={s.addBtnSmall} onPress={() => setShowCreate(true)}><Text style={s.addBtnSmallText}>+ Custom</Text></TouchableOpacity>
        </View>

        {allQuests.map(q => (
          <TouchableOpacity key={q.id} style={[s.qCard, isDone(q.id) && s.qDone, {backgroundColor: cardColor, borderColor: borderColor}]} onPress={() => toggle(q)}>
            <View style={{flex:1}}>
              <View style={s.qHeader}>
                <Text style={[s.qType, { color: cat?.color}]}>{q.custom ? 'Custom' : cat?.label}</Text>
                <Text style={s.qXP}>+{q.xp} XP</Text>
              </View>
              <Text style={[s.qTitle, isDone(q.id) && s.qDoneT, { color: isDone(q.id) ? mutedColor : textColor}]}>{q.title}</Text>
              {q.desc && <Text style={[s.qDesc, { color: mutedColor}]}>{q.desc}</Text>}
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

const HabitScreen = ({ $theme }) => {
  const { habits, setHabits } = useContext(HabitContext);
  const [showCreate, setShowCreate] = useState(false);
  const [nh, setNh] = useState({title: '', cat: 'mental'});

  const bgColor = $theme?.bgColor || '#0B0E14';
  const textColor = $theme?.textColor || '#E6EDF3';
  const cardColor = $theme?.cardColor || '#161B22';
  const borderColor = $theme?.borderColor || '#30363D';
  const mutedColor = $theme?.mutedColor || '#8B949E';
  const accent = $theme?.accent || '#48C6EF';
  const fontScale = $theme?.fontScale || 1;

  const add = () => {
    if (!nh.title.trim()) return;
    setHabits(h => [...h, {id:Date.now().toString(), n:nh.title.trim(), cat:nh.cat, s:0, d:false}]);
    setNh({title:'', cat:'mental'});
    setShowCreate(false);
  };

  const catColors = { physical:'#EF4444', mental:'#3B82F6', social:'#EC4899', creative:'#A855F7', career:'#10B981' };

  return (
    <SafeAreaView style={[s.screen, {backgroundColor: bgColor}]}>
      <StatusBar style={$theme?.theme === 'light' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.headerRow}><Text style={[s.title, { color: textColor}]}>Habit Tracker</Text>
          <TouchableOpacity style={s.addBtnSmall} onPress={() => setShowCreate(true)}><Text style={s.addBtnSmallText}>+ Add</Text></TouchableOpacity>
        </View>
        <Text style={[s.sub, { color: mutedColor}]}>Transform who you are through daily consistency.</Text>

        {habits.map(h => {
          const color = catColors[h.cat] || '#8B949E';
          const cat = CATEGORIES.find(c => c.id === h.cat);
          return (
            <TouchableOpacity key={h.id} style={[s.hCard, {backgroundColor: cardColor, borderColor: borderColor}]} onPress={() => setHabits(hs => hs.map(x => x.id===h.id ? {...x, d:!x.d, s:!x.d ? x.s+1 : Math.max(0,x.s-1)} : x))}>
              <View style={{flex:1}}>
                <View style={s.hHeader}>
                  <Text style={[s.hName, {color}]}>{h.n}</Text>
                  <Text style={[s.hCat, {color}]}>{cat?.icon} {cat?.label}</Text>
                </View>
                <Text style={[s.hStreak, { color: mutedColor}]}>🔥 {h.s} day streak</Text>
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
                    <Text style={{ color: c.color}}>{c.icon}</Text>
                    <Text style={{ color: nh.cat===c.id ? '#fff' : c.color}}>{c.label}</Text>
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

const SettingsScreen = ({ $theme }) => {
  const { setResponses } = useContext(ReflectionContext);
  const { setCustomQuests, setCompletedQuests } = useContext(QuestContext);
  const { setHabits } = useContext(HabitContext);
  const { appearance, setAppearance } = useContext(AppearanceContext);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [notifPermitted, setNotifPermitted] = useState(false);
  const [notifSound, setNotifSound] = useState(true);
  const [notifVibration, setNotifVibration] = useState(true);

  const bgColor = $theme?.bgColor || '#0B0E14';
  const textColor = $theme?.textColor || '#E6EDF3';
  const cardColor = $theme?.cardColor || '#161B22';
  const borderColor = $theme?.borderColor || '#30363D';
  const mutedColor = $theme?.mutedColor || '#8B949E';
  const accent = $theme?.accent || '#48C6EF';
  const fontScale = $theme?.fontScale || 1;

  const ACCENT_COLORS = [
    '#48C6EF', // Cyan (default)
    '#EF4444', // Red
    '#3B82F6', // Blue
    '#10B981', // Green
    '#A855F7', // Purple
    '#F59E0B', // Amber
    '#EC4899', // Pink
    '#06B6D4', // Sky
  ];

  const { theme, accentColor } = appearance;

  useEffect(() => {
    Notifications.getPermissionsAsync().then(({ status }) => setNotifPermitted(status === 'granted'));
  }, []);

  const scheduleNotifications = useCallback(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!notifPermitted || !notifEnabled) return;

    const sound = notifSound;
    const vibrate = notifVibration;

    // Morning notification
    await Notifications.scheduleNotificationAsync({
      content: { title: "🌅 Morning Reflection", body: "Define your trajectory for today", sound, vibrate },
      trigger: { hour: 7, minute: 0, repeats: true }
    });

    // Day notifications (3x)
    NOTIFICATION_TIMES.day.forEach(async (t, i) => {
      const prompts = FRAMEWORK.phases.day.prompts;
      await Notifications.scheduleNotificationAsync({
        content: { title: `☀️ Check-in ${i+1}`, body: prompts[i]?.q || "What am I avoiding right now?", sound, vibrate },
        trigger: { hour: t.hour, minute: t.minute, repeats: true }
      });
    });

    // Night notification
    await Notifications.scheduleNotificationAsync({
      content: { title: "🌙 Evening Summary", body: "Close the loop on your day", sound, vibrate },
      trigger: { hour: 21, minute: 0, repeats: true }
    });
  }, [notifPermitted, notifEnabled, notifSound, notifVibration]);

  const sendTestNotification = async () => {
    if (!notifPermitted) return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🧪 Test Notification",
        body: "Notifications are working! You'll receive daily check-ins.",
        sound: notifSound,
        vibrate: notifVibration
      },
      trigger: null // immediate
    });
  };

  const resetAll = () => {
    Alert.alert('Reset All Data?', 'This will clear reflections, quests, and habits.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => {
        setResponses({});
        setCustomQuests({ physical: [], mental: [], social: [], creative: [], career: [] });
        setCompletedQuests({});
        setHabits([
          {id:'1',n:'Morning Deep Work',cat:'career',s:3,d:false},
          {id:'2',n:'Reflection Journaling',cat:'mental',s:1,d:false},
          {id:'3',n:'No Social Media Before Noon',cat:'mental',s:5,d:true},
          {id:'4',n:'Evening Review',cat:'mental',s:2,d:false},
        ]);
        await AsyncStorage.multiRemove(['reflections', 'customQuests', 'completedQuests', 'habits']);
      }}
    ]);
  };

  const notifSchedule = [
    { time: '7:00 AM', label: '🌅 Morning Reflection', desc: 'Define your trajectory' },
    { time: '10:00 AM', label: '☀️ Day Check-in 1', desc: 'What am I avoiding?' },
    { time: '2:00 PM', label: '☀️ Day Check-in 2', desc: 'What decision am I putting off?' },
    { time: '6:00 PM', label: '☀️ Day Check-in 3', desc: 'What am I pretending not to see?' },
    { time: '9:00 PM', label: '🌙 Evening Summary', desc: 'Close the loop' },
  ];

  return (
    <SafeAreaView style={[s.screen, {backgroundColor: bgColor}]}>
      <StatusBar style={$theme?.theme === 'light' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={[s.title, { color: textColor}]}>Settings</Text>

        {/* Notifications Section */}
        <View style={[s.setCard, {backgroundColor: cardColor, borderColor: borderColor}]}>
          <Text style={[s.sectionTitle, { color: textColor}]}>🔔 Notifications</Text>

          <View style={s.notifToggleRow}>
            <View>
              <Text style={s.setLabel}>Daily Notifications</Text>
              <Text style={s.setDesc}>{notifEnabled ? '5 scheduled check-ins daily' : 'Tap to enable'}</Text>
            </View>
            <TouchableOpacity style={[s.toggleBtn, notifEnabled && s.toggleBtnOn]} onPress={() => {
              const newState = !notifEnabled;
              setNotifEnabled(newState);
              if (newState) {
                Notifications.requestPermissionsAsync().then(({ status }) => {
                  setNotifPermitted(status === 'granted');
                  if (status === 'granted') {
                    scheduleNotifications();
                    sendTestNotification();
                  } else {
                    setNotifEnabled(false);
                    Alert.alert('Permission Needed', 'Enable notifications in system settings to receive daily check-ins.');
                  }
                });
              } else {
                Notifications.cancelAllScheduledNotificationsAsync();
              }
            }}>
              <View style={[s.toggleThumb, notifEnabled && s.toggleThumbOn]} />
            </TouchableOpacity>
          </View>

          {notifEnabled && (
            <>
              <View style={[s.scheduleList, {borderTopColor: borderColor}]}>
                {notifSchedule.map((n, i) => (
                  <View key={i} style={s.scheduleItem}>
                    <View style={s.scheduleTime}>
                      <Text style={[s.scheduleTimeText, { color: accent}]}>{n.time}</Text>
                    </View>
                    <View style={s.scheduleInfo}>
                      <Text style={[s.scheduleLabel, { color: textColor}]}>{n.label}</Text>
                      <Text style={[s.scheduleDesc, { color: mutedColor}]}>{n.desc}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={[s.settingRow, {borderTopColor: borderColor}]}>
                <View>
                  <Text style={[s.setLabel, { color: textColor}]}>Notification Sound</Text>
                  <Text style={[s.setDesc, { color: mutedColor}]}>Play sound with notifications</Text>
                </View>
                <TouchableOpacity style={[s.toggleBtn, notifSound && s.toggleBtnOn]} onPress={() => setNotifSound(!notifSound)}>
                  <View style={[s.toggleThumb, notifSound && s.toggleThumbOn]} />
                </TouchableOpacity>
              </View>

              <View style={[s.settingRow, {borderTopColor: borderColor}]}>
                <View>
                  <Text style={[s.setLabel, { color: textColor}]}>Vibration</Text>
                  <Text style={[s.setDesc, { color: mutedColor}]}>Vibrate on notification</Text>
                </View>
                <TouchableOpacity style={[s.toggleBtn, notifVibration && s.toggleBtnOn]} onPress={() => setNotifVibration(!notifVibration)}>
                  <View style={[s.toggleThumb, notifVibration && s.toggleThumbOn]} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={[s.setBtn, {marginTop: 12, backgroundColor: '#238636'}]}
                onPress={sendTestNotification}>
                <Text style={s.setBtnT}>Send Test Notification</Text>
              </TouchableOpacity>
            </>
          )}

          {!notifEnabled && notifPermitted && (
            <TouchableOpacity style={[s.setBtn, {marginTop: 12, backgroundColor: '#30363D'}]}
              onPress={() => { setNotifEnabled(true); scheduleNotifications(); sendTestNotification(); }}>
              <Text style={s.setBtnT}>Enable & Send Test</Text>
            </TouchableOpacity>
          )}

          {!notifPermitted && (
            <TouchableOpacity style={[s.setBtn, {marginTop: 12, backgroundColor: '#30363D'}]}
              onPress={() => Notifications.requestPermissionsAsync().then(({status}) => {
                setNotifPermitted(status === 'granted');
                if (status === 'granted') { setNotifEnabled(true); scheduleNotifications(); sendTestNotification(); }
              })}>
              <Text style={s.setBtnT}>Request Permission</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Appearance Section */}
        <View style={[s.setCard, {backgroundColor: cardColor, borderColor: borderColor}]}>
          <Text style={[s.sectionTitle, { color: textColor}]}>🎨 Appearance</Text>

          <View style={s.settingRow}>
            <View>
              <Text style={s.setLabel}>Theme</Text>
              <Text style={s.setDesc}>Choose color scheme</Text>
            </View>
            <View style={s.themeOptions}>
              {['dark', 'light', 'system'].map(t => (
                <TouchableOpacity
                  key={t}
                  style={[s.themeOption, theme === t && s.themeOptionActive, {backgroundColor: cardColor, borderColor: borderColor}]}
                  onPress={() => setAppearance({ theme: t })}
                >
                  <Text style={[s.themeOptionText, theme === t && s.themeOptionTextActive]}>{t === 'dark' ? '🌙' : t === 'light' ? '☀️' : '📱'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={s.settingRow}>
            <View style={{flex:1}}>
              <Text style={[s.setLabel, { color: textColor}]}>Accent Color</Text>
              <Text style={[s.setDesc, { color: mutedColor}]}>UI highlight color</Text>
            </View>
            <View style={s.colorPicker}>
              {ACCENT_COLORS.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[s.colorDot, accentColor === c && s.colorDotActive, {borderColor: accentColor === c ? '#fff' : borderColor}]}
                  onPress={() => setAppearance({ accentColor: c })}
                >
                  {accentColor === c && <View style={[s.colorDotCheck, {backgroundColor: accentColor}]} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[s.settingRow, {borderTopColor: borderColor}]}>
            <View>
              <Text style={[s.setLabel, { color: textColor}]}>Text Size</Text>
              <Text style={[s.setDesc, { color: mutedColor}]}>Adjust font scaling</Text>
            </View>
            <View style={s.fontScaleRow}>
              <Text style={[s.fontScaleLabel, { color: mutedColor}]}>A</Text>
              <View style={[s.sliderTrack, {backgroundColor: borderColor}]}>
                <TouchableOpacity
                  style={s.sliderTouch}
                  onPressIn={(e) => {
                    const ratio = e.nativeEvent.locationX / e.nativeEvent.layout.width;
                    const newScale = Math.max(0.8, Math.min(1.2, 0.8 + ratio * 0.4));
                    setAppearance({ fontScale: parseFloat(newScale.toFixed(1)) });
                  }}
                  onPress={(e) => {
                    const ratio = e.nativeEvent.locationX / e.nativeEvent.layout.width;
                    const newScale = Math.max(0.8, Math.min(1.2, 0.8 + ratio * 0.4));
                    setAppearance({ fontScale: parseFloat(newScale.toFixed(1)) });
                  }}
                >
                  <View style={[s.sliderFill, {width: `${(fontScale - 0.8) / 0.4 * 100}%`}]} />
                  <View style={[s.sliderThumb, {left: `${(fontScale - 0.8) / 0.4 * 100}%`}]} />
                </TouchableOpacity>
              </View>
              <Text style={[s.fontScaleLabel, { color: mutedColor}]}>A</Text>
            </View>
          </View>

          <View style={[s.settingRow, {borderTopColor: borderColor}]}>
            <View>
              <Text style={[s.setLabel, { color: textColor}]}>Show Statistics</Text>
              <Text style={[s.setDesc, { color: mutedColor}]}>Display XP, streaks, progress</Text>
            </View>
            <TouchableOpacity style={[s.toggleBtn, showStats && s.toggleBtnOn]} onPress={() => setAppearance({ showStats: !showStats })}>
              <View style={[s.toggleThumb, showStats && s.toggleThumbOn]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Data Section */}
        <View style={[s.setCard, {backgroundColor: cardColor, borderColor: borderColor}]}>
          <Text style={[s.sectionTitle, { color: textColor}]}>💾 Data</Text>

          <TouchableOpacity style={[s.dataBtn, {backgroundColor: '#238636'}]} onPress={resetAll}>
            <Text style={s.dataBtnText}>🗑️ Reset All Data</Text>
            <Text style={s.dataBtnDesc}>Clear reflections, quests, habits</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.dataBtn, {backgroundColor: accent, borderColor: accent}]} onPress={() => Alert.alert('Export', 'Data export coming soon!')}>
            <Text style={[s.dataBtnText, { color: '#0B0E14'}]}>📤 Export Data</Text>
            <Text style={[s.dataBtnDesc, { color: '#0B0E14'}]}>Backup to file</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.dataBtn, {backgroundColor: cardColor, borderColor: borderColor}]} onPress={() => Alert.alert('Import', 'Data import coming soon!')}>
            <Text style={s.dataBtnText}>📥 Import Data</Text>
            <Text style={s.dataBtnDesc}>Restore from backup</Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={[s.setCard, {backgroundColor: cardColor, borderColor: borderColor}]}>
          <Text style={[s.sectionTitle, { color: textColor}]}>ℹ️ About</Text>
          <View style={[s.aboutItem, {borderBottomColor: borderColor}]}>
            <Text style={[s.aboutLabel, { color: mutedColor}]}>Version</Text>
            <Text style={[s.aboutValue, { color: textColor}]}>1.0.5</Text>
          </View>
          <View style={[s.aboutItem, {borderBottomColor: borderColor}]}>
            <Text style={[s.aboutLabel, { color: mutedColor}]}>Framework</Text>
            <Text style={[s.aboutValue, { color: textColor}]}>Dan Koe - Life in One Day</Text>
          </View>
          <View style={[s.aboutItem, {borderBottomColor: borderColor}]}>
            <Text style={[s.aboutLabel, { color: mutedColor}]}>Built With</Text>
            <Text style={[s.aboutValue, { color: textColor}]}>Expo + React Native</Text>
          </View>
          <View style={s.aboutItem}>
            <Text style={[s.aboutLabel, { color: mutedColor}]}>GitHub</Text>
            <Text style={[s.aboutValue, { color: textColor}]}>Yousefhany12/life-in-one-day</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const MainTabs = () => {
  const [responses, setResponses] = useState({});
  const [customQuests, setCustomQuests] = useState({ physical: [], mental: [], social: [], creative: [], career: [] });
  const [completedQuests, setCompletedQuests] = useState({});
  const [habits, setHabits] = useState([
    {id:'1',n:'Morning Deep Work',cat:'career',s:3,d:false},
    {id:'2',n:'Reflection Journaling',cat:'mental',s:1,d:false},
    {id:'3',n:'No Social Media Before Noon',cat:'mental',s:5,d:true},
    {id:'4',n:'Evening Review',cat:'mental',s:2,d:false},
  ]);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('reflections'),
      AsyncStorage.getItem('customQuests'),
      AsyncStorage.getItem('completedQuests'),
      AsyncStorage.getItem('habits'),
    ]).then(([r, cq, cq2, h]) => {
      if (r) setResponses(JSON.parse(r));
      if (cq) setCustomQuests(JSON.parse(cq));
      if (cq2) setCompletedQuests(JSON.parse(cq2));
      if (h) setHabits(JSON.parse(h));
    });
  }, []);

  useEffect(() => { AsyncStorage.setItem('reflections', JSON.stringify(responses)); }, [responses]);
  useEffect(() => { AsyncStorage.setItem('customQuests', JSON.stringify(customQuests)); }, [customQuests]);
  useEffect(() => { AsyncStorage.setItem('completedQuests', JSON.stringify(completedQuests)); }, [completedQuests]);
  useEffect(() => { AsyncStorage.setItem('habits', JSON.stringify(habits)); }, [habits]);

  // Appearance provider component
  const AppearanceProvider = ({ children }) => {
    const [appearance, setAppearance] = useState(DEFAULT_APPEARANCE);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
      AsyncStorage.getItem('appearance').then(v => {
        if (v) setAppearance({ ...DEFAULT_APPEARANCE, ...JSON.parse(v) });
        setLoaded(true);
      });
    }, []);

    const updateAppearance = useCallback((updates) => {
      setAppearance(prev => {
        const next = { ...prev, ...updates };
        AsyncStorage.setItem('appearance', JSON.stringify(next));
        return next;
      });
    }, []);

    if (!loaded) return <View style={s.screen} />;

    return (
      <AppearanceContext.Provider value={{ appearance, setAppearance: updateAppearance }}>
        {children}
      </AppearanceContext.Provider>
    );
  };

  const AppearanceConsumer = ({ children }) => {
    const { appearance } = useContext(AppearanceContext);
    const bgColor = appearance.theme === 'light' ? '#F5F5F5' : '#0B0E14';
    const textColor = appearance.theme === 'light' ? '#1A1A2E' : '#E6EDF3';
    const cardColor = appearance.theme === 'light' ? '#FFFFFF' : '#161B22';
    const borderColor = appearance.theme === 'light' ? '#E0E0E0' : '#30363D';
    const mutedColor = appearance.theme === 'light' ? '#757575' : '#8B949E';
    const accent = appearance.accentColor;
    const fontScale = appearance.fontScale;

    return (
      <View style={{ flex: 1, backgroundColor: bgColor }}>
        {React.Children.map(children, child =>
          React.isValidElement(child)
            ? React.cloneElement(child, {
                $theme: {
                  bgColor, textColor, cardColor, borderColor, mutedColor, accent, fontScale,
                  theme: appearance.theme,
                  showStats: appearance.showStats,
                }
              })
            : child
        )}
      </View>
    );
  };

  return (
    <ReflectionContext.Provider value={{ responses, setResponses }}>
      <QuestContext.Provider value={{ customQuests, setCustomQuests, completedQuests, setCompletedQuests }}>
        <HabitContext.Provider value={{ habits, setHabits }}>
          <AppearanceProvider>
            <AppearanceConsumer>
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
            </AppearanceConsumer>
        </AppearanceProvider>
      </HabitContext.Provider>
    </QuestContext.Provider>
  </ReflectionContext.Provider>
);
};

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
  body:{fontSize:14,color:'#8B949E',marginBottom:20,textAlign:'center',lineHeight:22},
  btn:{backgroundColor:'#48C6EF',paddingVertical:14,paddingHorizontal:32,borderRadius:12,alignItems:'center',marginTop:8},
  btnText:{ color:'#0B0E14',fontSize:17,fontWeight:'700'},

  // Phase header
  phaseHeader:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:16},
  phaseBadge:{width:48,height:48,borderRadius:14,alignItems:'center',justifyContent:'center'},
  phaseIcon:{fontSize:22},
  phaseInfo:{flex:1},
  phaseLabel:{fontSize:11,fontWeight:'600',color:'#8B949E',textTransform:'uppercase',letterSpacing:1},
  phaseTitle:{fontSize:20,fontWeight:'800',color:'#E6EDF3',marginTop:2},
  phaseSub:{fontSize:13,color:'#8B949E',marginTop:2},

  // Progress
  progressWrap:{marginBottom:20},
  progressBar:{height:6,borderRadius:3,backgroundColor:'#1F2937',overflow:'hidden'},
  progressFill:{height:'100%',borderRadius:3,transition:'width 0.3s'},
  progressLabels:{flexDirection:'row',justifyContent:'space-between',marginTop:8},
  progressLabel:{fontSize:11,color:'#8B949E',fontWeight:'600'},

  // Prompt Card
  promptCard:{backgroundColor:'#161B22',borderRadius:16,padding:20,marginBottom:20,borderWidth:1,borderColor:'#30363D',borderLeftWidth:4},
  promptNumber:{fontSize:12,fontWeight:'700',textTransform:'uppercase',letterSpacing:1,marginBottom:8},
  promptQuestion:{fontSize:17,color:'#E6EDF3',lineHeight:26,fontWeight:'500',marginBottom:16},
  exampleWrap:{backgroundColor:'#0B0E14',borderRadius:10,padding:14,marginBottom:16,borderWidth:1,borderColor:'#30363D'},
  exampleLabel:{fontSize:11,fontWeight:'700',color:'#48C6EF',textTransform:'uppercase',letterSpacing:1,marginBottom:6},
  exampleText:{fontSize:14,color:'#8B949E',lineHeight:22,fontStyle:'italic'},
  hintWrap:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  hintText:{fontSize:13,color:'#8B949E',fontStyle:'italic'},
  exampleBtn:{backgroundColor:'#30363D',paddingHorizontal:12,paddingVertical:6,borderRadius:8},
  exampleBtnText:{ color:'#48C6EF',fontSize:12,fontWeight:'600'},

  // Input
  inputWrap:{borderWidth:1,borderColor:'#30363D',borderRadius:12,padding:14,marginBottom:20,backgroundColor:'#161B22'},
  input:{fontSize:16,color:'#E6EDF3',backgroundColor:'transparent',minHeight:120,textAlignVertical:'top'},

  // Actions
  actionRow:{flexDirection:'row',justifyContent:'space-between',gap:12,marginBottom:24},
  backBtn:{flex:1,backgroundColor:'#1F2937',paddingVertical:14,borderRadius:12,alignItems:'center'},
  backBtnText:{ color:'#8B949E',fontSize:16,fontWeight:'600'},
  submitBtn:{flex:1,paddingVertical:14,borderRadius:12,alignItems:'center'},
  submitBtnText:{ color:'#0B0E14',fontSize:16,fontWeight:'700'},

  // Phase nav dots
  phaseNav:{flexDirection:'row',justifyContent:'center',gap:12,paddingTop:8},
  phaseDot:{alignItems:'center',gap:4},
  phaseDotActive:{transform:[{scale:1.1}]},
  phaseDotDone:{opacity:0.7},
  phaseDotLabel:{fontSize:22},
  phaseDotLabelActive:{ color:'#fff'},

  // Journal
  entry:{backgroundColor:'#161B22',borderRadius:12,padding:16,marginBottom:12,borderWidth:1,borderColor:'#30363D'},
  eh:{fontSize:12,fontWeight:'600',color:'#48C6EF',textTransform:'capitalize',marginBottom:4},
  ep:{fontSize:13,color:'#8B949E',marginBottom:6,fontStyle:'italic'},
  et:{fontSize:15,color:'#E6EDF3',lineHeight:22},
  empty:{ color:'#8B949E',textAlign:'center',fontSize:15,marginTop:40},

  // Quest categories
  catTabs:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:16},
  catTab:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:14,paddingVertical:8,borderRadius:20,borderWidth:1,borderColor:'#30363D',backgroundColor:'#161B22'},
  catTabActive:{backgroundColor:'#1F2937',borderColor:'transparent'},
  catIcon:{fontSize:16},
  catLabel:{fontSize:13,fontWeight:'600',color:'#8B949E'},
  catLabelActive:{ color:'#fff'},

  xpCard:{backgroundColor:'#161B22',padding:20,borderRadius:16,alignItems:'center',marginBottom:20,borderWidth:1,borderColor:'#30363D'},
  xpLabel:{ color:'#8B949E',fontSize:12,textTransform:'uppercase',letterSpacing:1},
  xpVal:{ color:'#48C6EF',fontSize:32,fontWeight:'800',marginVertical:4},
  xpSub:{ color:'#E6EDF3',fontSize:14,fontWeight:'600'},

  sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12,marginTop:8},
  sectionTitle:{fontSize:16,fontWeight:'700',color:'#E6EDF3'},
  addBtnSmall:{backgroundColor:'#30363D',paddingHorizontal:12,paddingVertical:6,borderRadius:8},
  addBtnSmallText:{ color:'#48C6EF',fontSize:12,fontWeight:'600'},

  qCard:{backgroundColor:'#161B22',padding:16,borderRadius:12,marginBottom:12,flexDirection:'row',alignItems:'flex-start',borderWidth:1,borderColor:'#30363D'},
  qDone:{opacity:0.5,borderColor:'#238636'},
  qHeader:{flexDirection:'row',justifyContent:'space-between',marginBottom:6},
  qType:{fontSize:11,fontWeight:'600',textTransform:'uppercase'},
  qXP:{fontSize:12,fontWeight:'700',color:'#48C6EF'},
  qTitle:{ color:'#E6EDF3',fontSize:15,fontWeight:'600',marginBottom:4},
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
  modalCancelText:{ color:'#8B949E',fontWeight:'600'},
  modalConfirm:{flex:1,paddingVertical:12,borderRadius:8,alignItems:'center'},
  modalConfirmText:{ color:'#0B0E14',fontWeight:'700'},

  // Settings
  setCard:{backgroundColor:'#161B22',borderRadius:12,padding:16,marginBottom:12,borderWidth:1,borderColor:'#30363D'},
  setLabel:{fontSize:14,color:'#8B949E',marginBottom:4},
  setDesc:{fontSize:12,color:'#58A6FF',marginTop:2},
  setBtn:{backgroundColor:'#30363D',borderRadius:8,paddingVertical:10,paddingHorizontal:16,alignItems:'center'},
  setBtnT:{ color:'#48C6EF',fontWeight:'600'},
  notifToggleRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  toggleBtn:{width:52,height:28,borderRadius:14,backgroundColor:'#30363D',justifyContent:'center',paddingHorizontal:2},
  toggleBtnOn:{backgroundColor:'#48C6EF'},
  toggleThumb:{width:24,height:24,borderRadius:12,backgroundColor:'#fff'},
  toggleThumbOn:{transform:[{translateX:24}]},
  scheduleList:{marginTop:12,paddingTop:12,borderTopWidth:1,borderTopColor:'#30363D'},
  scheduleItem:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:8},
  scheduleTime:{width:70,alignItems:'flex-end'},
  scheduleTimeText:{fontSize:12,fontWeight:'600',color:'#48C6EF'},
  scheduleInfo:{flex:1},
  scheduleLabel:{fontSize:13,fontWeight:'600',color:'#E6EDF3'},
  scheduleDesc:{fontSize:11,color:'#8B949E',marginTop:2},
  settingRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:8},
  themeOptions:{flexDirection:'row',gap:8},
  themeOption:{width:44,height:44,borderRadius:10,backgroundColor:'#0B0E14',borderWidth:1,borderColor:'#30363D',alignItems:'center',justifyContent:'center'},
  themeOptionActive:{borderColor:'#48C6EF',backgroundColor:'#161B22'},
  themeOptionText:{fontSize:20},
  themeOptionTextActive:{ color:'#48C6EF'},
  colorPicker:{flexDirection:'row',gap:8},
  colorDot:{width:28,height:28,borderRadius:14,borderWidth:2,borderColor:'#30363D'},
  colorDotActive:{borderColor:'#fff',transform:[{scale:1.1}]},
  colorDotCheck:{width:'100%',height:'100%',borderRadius:14,justifyContent:'center',alignItems:'center'},
  fontScaleRow:{flexDirection:'row',alignItems:'center',gap:12,flex:1},
  fontScaleLabel:{fontSize:16,fontWeight:'600',color:'#8B949E',width:24},
  sliderTrack:{flex:1,height:6,borderRadius:3,backgroundColor:'#30363D'},
  sliderFill:{height:'100%',backgroundColor:'#48C6EF',borderRadius:3},
  sliderThumb:{position:'absolute',top:-6,width:18,height:18,borderRadius:9,backgroundColor:'#48C6EF',borderWidth:2,borderColor:'#fff'},
  sliderTouch:{flex:1},
  sectionTitle:{fontSize:16,fontWeight:'700',color:'#E6EDF3',marginBottom:16},
  dataBtn:{backgroundColor:'#238636',borderRadius:8,padding:14,flexDirection:'row',alignItems:'center',gap:12,marginBottom:8},
  dataBtnText:{ color:'#fff',fontSize:15,fontWeight:'600',flex:1},
  dataBtnDesc:{ color:'#8B949E',fontSize:12,flex:1,textAlign:'right'},
  aboutItem:{flexDirection:'row',justifyContent:'space-between',paddingVertical:8,borderBottomWidth:1,borderBottomColor:'#30363D'},
  aboutLabel:{fontSize:14,color:'#8B949E'},
  aboutValue:{fontSize:14,color:'#E6EDF3',fontWeight:'600'},
  danger:{marginTop:24,alignItems:'center'},
  dangerT:{ color:'#F85149',fontSize:15,fontWeight:'600'},

  // Onboarding
  onboardContainer:{flex:1,backgroundColor:'#0B0E14',justifyContent:'space-between',paddingHorizontal:24},
  onboardProgressWrap:{marginTop:60,marginBottom:32},
  onboardProgressBar:{height:4,borderRadius:2,backgroundColor:'#1F2937',overflow:'hidden'},
  onboardProgressFill:{height:'100%',backgroundColor:'#48C6EF',borderRadius:2,transition:'width 0.3s'},
  onboardDots:{flexDirection:'row',justifyContent:'center',gap:8,marginTop:12},
  onboardDot:{width:8,height:8,borderRadius:4,backgroundColor:'#30363D'},
  onboardDotActive:{backgroundColor:'#48C6EF'},
  onboardScroll:{flex:1},
  onboardCard:{backgroundColor:'#161B22',borderRadius:20,padding:32,borderWidth:1,borderColor:'#30363D'},
  onboardIcon:{fontSize:64,textAlign:'center',marginBottom:16},
  onboardTitle:{fontSize:28,fontWeight:'800',color:'#E6EDF3',textAlign:'center',marginBottom:16},
  onboardBody:{fontSize:16,color:'#8B949E',textAlign:'center',lineHeight:26},
  onboardBottom:{flexDirection:'row',justifyContent:'space-between',paddingBottom:40,gap:12},
  btnSecondary:{backgroundColor:'#1F2937'},
  btnTextSecondary:{ color:'#8B949E'},
  btnPrimary:{backgroundColor:'#48C6EF'},
});