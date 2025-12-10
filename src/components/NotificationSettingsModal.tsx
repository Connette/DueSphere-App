import { useState, useEffect } from 'react';
import { Bell, Smartphone, X, Save } from 'lucide-react';

interface NotificationSettingsModalProps {
  onClose: () => void;
}

const countryCodes = [
  { code: '+1', country: 'US/CA', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+61', country: 'AU', flag: '🇦🇺' },
  { code: '+63', country: 'PH', flag: '🇵🇭' },
  { code: '+91', country: 'IN', flag: '🇮🇳' },
  { code: '+86', country: 'CN', flag: '🇨🇳' },
  { code: '+81', country: 'JP', flag: '🇯🇵' },
  { code: '+82', country: 'KR', flag: '🇰🇷' },
  { code: '+49', country: 'DE', flag: '🇩🇪' },
  { code: '+33', country: 'FR', flag: '🇫🇷' },
  { code: '+39', country: 'IT', flag: '🇮🇹' },
  { code: '+34', country: 'ES', flag: '🇪🇸' },
  { code: '+52', country: 'MX', flag: '🇲🇽' },
  { code: '+55', country: 'BR', flag: '🇧🇷' },
  { code: '+7', country: 'RU', flag: '🇷🇺' },
  { code: '+27', country: 'ZA', flag: '🇿🇦' },
  { code: '+20', country: 'EG', flag: '🇪🇬' },
  { code: '+971', country: 'AE', flag: '🇦🇪' },
  { code: '+65', country: 'SG', flag: '🇸🇬' },
  { code: '+60', country: 'MY', flag: '🇲🇾' },
  { code: '+66', country: 'TH', flag: '🇹🇭' },
  { code: '+84', country: 'VN', flag: '🇻🇳' },
  { code: '+62', country: 'ID', flag: '🇮🇩' },
  { code: '+64', country: 'NZ', flag: '🇳🇿' },
];

export default function NotificationSettingsModal({ onClose }: NotificationSettingsModalProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [browserEnabled, setBrowserEnabled] = useState(false);

  useEffect(() => {
    // Load existing settings
    const smsSettings = localStorage.getItem('smsNotifications');
    if (smsSettings) {
      try {
        const parsed = JSON.parse(smsSettings);
        if (parsed.enabled && parsed.phoneNumber) {
          setSmsEnabled(true);
          // Parse country code and phone number
          const fullNumber = parsed.phoneNumber;
          // Try to extract country code
          const matchedCode = countryCodes.find(c => fullNumber.startsWith(c.code));
          if (matchedCode) {
            setCountryCode(matchedCode.code);
            setPhoneNumber(fullNumber.substring(matchedCode.code.length));
          } else {
            setPhoneNumber(fullNumber);
          }
        }
      } catch (e) {
        console.error('Error parsing SMS settings:', e);
      }
    }

    // Check browser notification status
    if ('Notification' in window) {
      setBrowserEnabled(Notification.permission === 'granted');
    }
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setBrowserEnabled(true);
        new Notification('DueSphere Notifications Enabled', {
          body: 'Browser notifications are now active!',
          icon: '/favicon.ico'
        });
      }
    }
  };

  const handleSaveSettings = () => {
    if (smsEnabled && phoneNumber) {
      // Save SMS preferences
      const fullNumber = `${countryCode}${phoneNumber}`;
      localStorage.setItem('smsNotifications', JSON.stringify({
        enabled: true,
        phoneNumber: fullNumber
      }));
    } else if (!smsEnabled) {
      // Disable SMS notifications
      localStorage.setItem('smsNotifications', JSON.stringify({
        enabled: false,
        phoneNumber: ''
      }));
    }
    
    alert('Notification settings saved successfully!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-gray-800">Notification Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <p className="text-gray-600 mb-6">
          Manage your notification preferences and update your contact information.
        </p>

        {/* Browser Notifications */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-3">
            <Bell className="w-6 h-6 text-blue-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-gray-800 mb-1">Browser Notifications</h3>
              <p className="text-gray-600 text-sm mb-3">
                Get alerts on this device when assignments are due soon.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">
                  Status: <span className={browserEnabled ? 'text-green-600' : 'text-gray-500'}>
                    {browserEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </span>
                {!browserEnabled && (
                  <button
                    onClick={requestNotificationPermission}
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                  >
                    Enable
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SMS Notifications */}
        <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-start gap-3 mb-3">
            <Smartphone className="w-6 h-6 text-green-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-gray-800 mb-1">SMS Notifications</h3>
              <p className="text-gray-600 text-sm mb-3">
                Receive text message reminders on your phone.
              </p>
              
              <label className="flex items-center gap-2 mb-3">
                <input
                  type="checkbox"
                  checked={smsEnabled}
                  onChange={(e) => setSmsEnabled(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-gray-700 text-sm">Enable SMS notifications</span>
              </label>

              {smsEnabled && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">Country Code</label>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                    >
                      {countryCodes.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.flag} {country.code} ({country.country})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">Phone Number</label>
                    <div className="flex gap-2">
                      <div className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 flex items-center">
                        {countryCode}
                      </div>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="1234567890"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <p className="text-gray-500 text-xs mt-1">
                      Enter your number without the country code
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveSettings}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>

        <p className="text-gray-500 text-xs text-center mt-4">
          Note: SMS integration requires backend setup and is not yet active.
        </p>
      </div>
    </div>
  );
}