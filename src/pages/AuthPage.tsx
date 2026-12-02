import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Smartphone, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAppStore } from '@/store/useAppStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const AuthPage = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { setAuth, isAuthenticated } = useAppStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chats');
    }
  }, [isAuthenticated, navigate]);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }
    setIsLoading(true);
    // Simulate OTP send
    await new Promise((r) => setTimeout(r, 1500));
    setIsLoading(false);
    setStep('otp');
    toast.success('Demo OTP step opened — no SMS was sent.');
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setIsLoading(false);
    setAuth(phone);
    toast.success('Demo code accepted — prototype session started.');
    navigate('/chats');
  };

  const features = [
    { icon: Shield, text: 'Privacy-first interface concept' },
    { icon: Eye, text: 'Phone number not shown in chat UI' },
    { icon: Lock, text: 'QR-based contact flow concept' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="pt-12 pb-8 px-6 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-20 h-20 mx-auto rounded-3xl gradient-primary flex items-center justify-center shadow-glow mb-6"
        >
          <Shield className="w-10 h-10 text-primary-foreground" />
        </motion.div>
        <h1 className="text-3xl font-bold mb-2">PriviaChat</h1>
        <p className="text-muted-foreground">Privacy-first messaging</p>
      </motion.div>

      {/* Features */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="px-6 mb-8"
      >
        <div className="flex justify-center gap-4 flex-wrap">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary-soft text-primary text-sm font-medium"
            >
              <feature.icon className="w-4 h-4" />
              <span>{feature.text}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Form */}
      <div className="flex-1 px-6 pb-8">
        <Card variant="neumorphic" className="p-6 max-w-sm mx-auto">
          <AnimatePresence mode="wait">
            {step === 'phone' ? (
              <motion.form
                key="phone"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSendOTP}
                className="space-y-6"
              >
                <div className="text-center mb-6">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-soft flex items-center justify-center mb-4">
                    <Smartphone className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">Enter your phone</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Demo only: enter any six digits. No SMS will be sent.
                  </p>
                </div>

                <div className="space-y-2">
                  <Input
                    type="tel"
                    placeholder="+1 234 567 8900"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="text-center text-lg"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={isLoading || phone.length < 10}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleVerifyOTP}
                className="space-y-6"
              >
                <div className="text-center mb-6">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-soft flex items-center justify-center mb-4">
                    <Lock className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">Enter verification code</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Sent to {phone}
                  </p>
                </div>

                <div className="space-y-2">
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-[0.5em] font-bold"
                    maxLength={6}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={isLoading || otp.length !== 6}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      Verify
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>

                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Change phone number
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </Card>
      </div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-xs text-muted-foreground pb-8 px-6"
      >
        This interface is a front-end prototype; no SMS or messaging provider is connected.
        <br />
        End-to-end encryption and real message delivery are not implemented in this prototype.
      </motion.p>
    </div>
  );
};

export default AuthPage;
