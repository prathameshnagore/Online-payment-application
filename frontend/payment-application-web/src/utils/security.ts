const PIN_KEY = 'user_transaction_pin';
const BIOMETRIC_ENABLED_KEY = 'biometric_login_enabled';

export const isBiometricSupported = async () => {
    return false; // Web doesn't natively support React Native biometrics
};

export const authenticateWithBiometrics = async (promptMessage = 'Authenticate to access Wallet') => {
    return false;
};

export const enableBiometricLogin = async (enabled: boolean) => {
    localStorage.setItem(BIOMETRIC_ENABLED_KEY, enabled ? 'true' : 'false');
};

export const isBiometricLoginEnabled = async () => {
    const value = localStorage.getItem(BIOMETRIC_ENABLED_KEY);
    return value === 'true';
};

export const setTransactionPIN = async (pin: string) => {
    localStorage.setItem(PIN_KEY, pin);
};

export const verifyTransactionPIN = async (pin: string) => {
    const storedPin = localStorage.getItem(PIN_KEY);
    return storedPin === pin;
};

export const hasTransactionPIN = async () => {
    const storedPin = localStorage.getItem(PIN_KEY);
    return storedPin !== null;
};
