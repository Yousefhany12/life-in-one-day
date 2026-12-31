import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, TouchableOpacity, Alert, useColorScheme, SafeAreaView, ScrollView, TextInput, View as ViewComponent, KeyboardAvoidingView, TouchableWithoutFeedback } from 'react-native';
import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';

// Framework data - Dan Koe's framework
const FRAMEWORK = {
  title: 'Life in One Day',
  description: 'Fix your entire life in one day using Dan Koe\'s framework',
  phases: {
    morning: {
      title: 'Morning Reflection',
      subtitle: 'Describe your future vs. current path',
      prompts: [
        'Describe an average Tuesday 5 years from now if nothing changes',
        'Describe the Tuesday you actually want'
      ]
    },
    day: {
      title: 'Through the Day',
      subtitle: 'Random reflective questions',
      prompts: [
        'What am I avoiding right now?',
        'What decision am I putting off?',
        'What am I pretending not to see?',
        'What do I truly want?'
      ]
    },
    night: {
      title: 'Evening Summary',
      subtitle: 'Two lines to close the day',
      prompts: [
        'The life I refuse to live',
        'The life I\'m building'
      ]
    }
  },
  gamification: {
    vision: 'How you win',
    mission: 'One-year goal',
    bossFight: 'One month = boss fight',
    nextQuest: 'Today = next quest'
  }
};

// --- Onboarding Screen ---
const OnboardingScreen = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const [fontsLoaded] = useFonts({});

  const steps = [
    {
      title: 'Welcome to Life in One Day',
      body: 'Inspired by Dan Koe\'s article that has helped millions. This app guides you through a structured one-day reflection process using a proven framework.'
    },
    {
      title: 'The Framework',
      body: 'Three phases in one day: Morning reflection, staying aware through the day, and evening summary. Your vision is how you win, your one-year goal is the mission, one month is the boss fight, and today is the next quest.'
    },
    {
      title: 'Get Started',
      body: 'Begin the three-phase journey or explore the framework at your own pace.',
      buttonText: 'Start Your Journey'
    }
  ];

  if (!fontsLoaded) return null;

  const goToNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      navigation.navigate('Main');
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{steps[step].title}</Text>
        <Text style={styles.bodyText}>{steps[step].body}</Text>
        {step < steps.length - 1 ? (
          <TouchableOpacity style={styles.button} onPress={goToNext}>
            <Text style={styles.buttonText}>Next →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.button} onPress={goToNext}>
            <Text style={styles.buttonText}>{steps[step].buttonText}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Main Reflection Screen ---
const MainScreen = ({ navigation, route }) => {
  const [phase, setPhase] = useState('morning');
  const [responses, setResponses] = useState({});
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [fontsLoaded] = useFonts({});
  const colorScheme = useColorScheme();

  const handleAnswer = (answer) => {
    setResponses(prev => ({
      ...prev,
      [phase]: (prev[phase] || []).concat([{ answer, prompt: FRAMEWORK.phases[phase].prompts[currentPromptIndex] }])
    }));

    if (currentPromptIndex < FRAMEWORK.phases[phase].prompts.length - 1) {
      setCurrentPromptIndex(currentPromptIndex + 1);
    } else {
      const phaseOrder = ['morning', 'day', 'night'];
      const currentIndex = phaseOrder.indexOf(phase);
      if (currentIndex < phaseOrder.length - 1) {
        setPhase(phaseOrder[currentIndex + 1]);
        setCurrentPromptIndex(0);
      } else {
        // Complete - save and go to journal
        Alert.alert('Complete!', 'Your day is recorded.');
        navigation.navigate('Journal');
      }
    }
  };

  const phaseData = FRAMEWORK.phases[phase];

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{phaseData.title}</Text>
          <Text style={styles.headerSubtitle}>{phaseData.subtitle}</Text>
        </View>

        <View style={styles.promptBox}>
          <Text style={styles.promptText}>{phaseData.prompts[currentPromptIndex]}</Text>
        </View>

        <KeyboardAvoidingView
          behavior="padding"
          style={styles.inputContainer}
          keyboardVerticalOffset={100}
        >
          <TextInput
            ref={input => { input?.focus(); }}
            style={styles.input}
            placeholder="Type your response..."
            onChangeText={(text) => {}}
            onSubmitEditing={() => handleAnswer('')}
            returnKeyType="next"
          />
        </KeyboardAvoidingView>

        <TouchableOpacity style={styles.submitButton} onPress={() => handleAnswer('')}>
          <Text style={styles.submitButtonText}>
            {currentPromptIndex < FRAMEWORK.phases[phase].prompts.length - 1 ? 'Next →' : 'Submit & Complete'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Journal Screen ---
const JournalScreen = ({ navigation }) => {
  const [fontsLoaded] = useFonts({});
  const colorScheme = useColorScheme();

  if (!fontsLoaded) return null;

  const [savedEntries, setSavedEntries] = useState([]);

  useEffect(() => {
    // In a real app, load from AsyncStorage or persistent storage
    // For now, we'll keep it in memory
  }, []);

  const addEntry = (phase, response) => {
    setSavedEntries(prev => [...prev, { phase, response }]);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Journal</Text>
          <Text style={styles.subtitle}>Your reflections</Text>
        </View>

        {savedEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text>No entries yet. Complete a day to start.</Text>
          </View>
        ) : (
          <View style={{ padding: 8 }}>
            {savedEntries.map((entry, i) => (
              <View key={i} style={styles.entry}>
                <Text style={styles.entryPhase}>{entry.phase}:</Text>
                <Text style={styles.entryText}>{entry.response}</Text>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.newEntryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.newEntryButtonText}>New Entry</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Alarm/Settings Screen ---
const AlarmScreen = ({ navigation }) => {
  const [fontsLoaded] = useFonts({});
  const colorScheme = useColorScheme();

  if (!fontsLoaded) return null;

  const reflectiveQuestions = [
    'What am I avoiding right now?',
    'What decision am I putting off?',
    'What am I pretending not to see?',
    'What do I truly want?',
    'What small step can I take today?'
  ];

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Daily Alarms</Text>
          <Text style={styles.subtitle}>Reflective questions throughout your day</Text>
        </View>

        {reflectiveQuestions.map((question, i) => (
          <View key={i} style={styles.questionCard}>
            <Text style={styles.questionText}>{question}</Text>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert('Noted', 'You marked this as addressed')}>
              <Text style={styles.actionButtonText}>Mark</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.setReminderButton} onPress={() => {
          Notifications.scheduleNotificationAsync({
            content: {
              title: 'Life in One Day',
              body: 'Time for your daily reflection!',
            },
            trigger: null, // Immediate, or specify a trigger time
          });
          Alert.alert('Reminder set', 'You\'ll get a notification to reflect today.');
        }}>
          <Text style={styles.setReminderText}>Set daily reminder</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- App Navigation ---
const AppNavigator = require('@react-navigation/native').createNativeStackNavigator();

function AppContainer() {
  return (
    <NavigationContainer>
      <AppNavigator
        startRoot={"Onboarding"}
        screenOptions={{ headerShown: false }}
      >
        <AppNavigator.Screen name="Onboarding" component={OnboardingScreen} />
        <AppNavigator.Screen name="Main" component={MainScreen} />
        <AppNavigator.Screen name="Journal" component={JournalScreen} />
        <AppNavigator.Screen name="Alarm" component={AlarmScreen} />
      </AppNavigator>
    </NavigationContainer>
  );
}

// --- Main App Component ---
export default function App() {
  const [fontsLoaded] = useFonts({});

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      <AppNavigator />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  bodyText: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    color: '#666',
  },
  button: {
    backgroundColor: '#4285f4',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  promptBox: {
    backgroundColor: '#f0f0f0',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  promptText: {
    fontSize: 18,
    marginBottom: 16,
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  input: {
    fontSize: 16,
    height: 150,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 150,
  },
  submitButton: {
    backgroundColor: '#4285f4',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    color: '#666',
  },
  header2: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  entry: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  entryPhase: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  entryText: {
    fontSize: 15,
  },
  newEntryButton: {
    marginTop: 20,
    backgroundColor: '#4285f4',
    padding: 12,
    borderRadius: 8,
  },
  newEntryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  questionCard: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
  },
  questionText: {
    fontSize: 16,
    marginBottom: 8,
  },
  actionButton: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#4285f4',
    fontSize: 13,
  },
  setReminderButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#e8f0fe',
    borderRadius: 8,
    alignItems: 'center',
  },
  setReminderText: {
    color: '#1a73e8',
    fontSize: 15,
  },
});