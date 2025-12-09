import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Keyboard, Bell } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { QRCodeDisplay } from '@/components/qr/QRCodeDisplay';
import { EnterCodeForm } from '@/components/qr/EnterCodeForm';
import { ContactRequestCard } from '@/components/contacts/ContactRequestCard';
import { BottomNav } from '@/components/navigation/BottomNav';
import { useAppStore } from '@/store/useAppStore';

const QRPage = () => {
  const { contactRequests, addContactRequest } = useAppStore();
  const pendingRequests = contactRequests.filter((r) => r.status === 'pending');

  const handleCodeSubmit = (code: string) => {
    // Simulate finding a user and sending request
    addContactRequest({
      id: Date.now().toString(),
      fromName: 'Unknown User',
      fromAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${code}`,
      timestamp: new Date(),
      status: 'pending',
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-4"
      >
        <h1 className="text-2xl font-bold">Add Contact</h1>
        <p className="text-sm text-muted-foreground">
          Share your QR code or enter a friend's code
        </p>
      </motion.header>

      <div className="px-4 py-6">
        {/* Pending Requests */}
        {pendingRequests.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-6"
          >
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-primary" />
              <h2 className="font-semibold">Pending Requests</h2>
              <span className="px-2 py-0.5 text-xs font-bold rounded-full gradient-primary text-primary-foreground">
                {pendingRequests.length}
              </span>
            </div>
            <div className="space-y-3">
              <AnimatePresence>
                {pendingRequests.map((request) => (
                  <ContactRequestCard key={request.id} request={request} />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Tabs */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Tabs defaultValue="qr" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger
                value="qr"
                className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-soft gap-2"
              >
                <QrCode className="w-4 h-4" />
                My QR Code
              </TabsTrigger>
              <TabsTrigger
                value="code"
                className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-soft gap-2"
              >
                <Keyboard className="w-4 h-4" />
                Enter Code
              </TabsTrigger>
            </TabsList>

            <TabsContent value="qr">
              <Card variant="neumorphic" className="p-6">
                <QRCodeDisplay />
              </Card>
            </TabsContent>

            <TabsContent value="code">
              <Card variant="neumorphic" className="p-6">
                <EnterCodeForm onSubmit={handleCodeSubmit} />
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-muted-foreground mt-8 px-4"
        >
          Your code refreshes periodically for extra privacy.
          <br />
          Contact requests require approval before chatting.
        </motion.p>
      </div>

      <BottomNav />
    </div>
  );
};

export default QRPage;
