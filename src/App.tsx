import { useState } from 'react';
import BottomNav, { type Tab } from './components/BottomNav';
import HomeScreen from './screens/HomeScreen';
import TransactionsScreen from './screens/TransactionsScreen';
import InsightsScreen from './screens/InsightsScreen';
import ProfileScreen from './screens/ProfileScreen';
import VoiceCaptureSheet from './components/VoiceCaptureSheet';
import TypedEntrySheet from './components/TypedEntrySheet';
import ReviewSheet from './components/ReviewSheet';
import TransactionEditSheet from './components/TransactionEditSheet';
import { useApp } from './state/store';
import type { ParsedTxn, Transaction } from './types';

export default function App() {
  const { dispatch } = useApp();
  const [tab, setTab] = useState<Tab>('home');

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [typedOpen, setTypedOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewItems, setReviewItems] = useState<ParsedTxn[]>([]);
  const [reviewSource, setReviewSource] = useState<'voice' | 'typed'>('voice');

  const [editing, setEditing] = useState<Transaction | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  function handleParsed(items: ParsedTxn[], source: 'voice' | 'typed') {
    setReviewItems(items);
    setReviewSource(source);
    setVoiceOpen(false);
    setTypedOpen(false);
    setReviewOpen(true);
  }

  function handleConfirm(items: ParsedTxn[]) {
    if (items.length > 0) {
      dispatch({ type: 'ADD_TRANSACTIONS', payload: { items, source: reviewSource } });
    }
    setReviewOpen(false);
    setReviewItems([]);
    setTab('home');
  }

  function openEdit(t: Transaction) {
    setEditing(t);
    setEditOpen(true);
  }

  return (
    <div className="min-h-screen flex justify-center bg-ink-100">
      <div className="w-full max-w-md min-h-screen bg-ink-100 relative">
        {tab === 'home' && (
          <HomeScreen
            onSeeAll={() => setTab('transactions')}
            onEditTxn={openEdit}
          />
        )}
        {tab === 'transactions' && <TransactionsScreen onEditTxn={openEdit} />}
        {tab === 'insights' && <InsightsScreen />}
        {tab === 'profile' && <ProfileScreen />}

        <BottomNav active={tab} onChange={setTab} onMicTap={() => setVoiceOpen(true)} />

        <VoiceCaptureSheet
          open={voiceOpen}
          onClose={() => setVoiceOpen(false)}
          onParsed={handleParsed}
          onSwitchToTyped={() => {
            setVoiceOpen(false);
            setTypedOpen(true);
          }}
        />
        <TypedEntrySheet
          open={typedOpen}
          onClose={() => setTypedOpen(false)}
          onParsed={handleParsed}
        />
        <ReviewSheet
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          items={reviewItems}
          source={reviewSource}
          onConfirm={handleConfirm}
        />
        <TransactionEditSheet
          open={editOpen}
          txn={editing}
          onClose={() => setEditOpen(false)}
        />
      </div>
    </div>
  );
}
