// Expo / React Native apps expect the entrypoint to be a JavaScript file in many tooling flows
// (Metro, EAS, native release builds). Keep this file simple and stable.
import "react-native-gesture-handler";

import { registerRootComponent } from "expo";

import App from "./App";

registerRootComponent(App);

