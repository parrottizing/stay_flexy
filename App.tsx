import 'react-native-gesture-handler';

import { ProgressProvider } from './src/context/ProgressContext';
import { SettingsProvider } from './src/context/SettingsContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SettingsProvider>
      <ProgressProvider>
        <RootNavigator />
      </ProgressProvider>
    </SettingsProvider>
  );
}
