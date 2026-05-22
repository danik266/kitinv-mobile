// Run via: npx expo start, then in Expo Go open the app.
// This script just shows how to reset - the actual reset happens in the app.
console.log('To reset onboarding, add this line temporarily in _layout.tsx useEffect:');
console.log("  await AsyncStorage.removeItem('@samga_onboarding_complete');");
console.log("  await AsyncStorage.removeItem('@samga_user_role');");
