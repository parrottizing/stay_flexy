import 'react-native-gesture-handler';

import { ProgressProvider } from './src/context/ProgressContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <ProgressProvider>
      <RootNavigator />
    </ProgressProvider>
  );
}
