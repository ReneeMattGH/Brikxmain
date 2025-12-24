import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAccount, useBalance, useDisconnect, useConnect, useChainId } from 'wagmi';
import { mainnet, sepolia, polygon } from 'wagmi/chains';
import { useNavigate } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet as WalletIcon, Send, Download, ExternalLink, Copy, CheckCircle2, AlertCircle, Loader2, Coins, RefreshCw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useBRXToken } from '@/hooks/useBRXToken';

interface Token {
  symbol: string;
  name: string;
  balance: string;
  value: number;
  logo: string;
  color: string;
}

interface Transaction {
  hash: string;
  type: 'buy' | 'sell' | 'transfer';
  amount: string;
  token: string;
  date: string;
}

const SUPPORTED_CHAINS = [
  { id: mainnet.id, name: 'Ethereum', icon: '⟠' },
  { id: sepolia.id, name: 'Sepolia', icon: '🧪' },
  { id: polygon.id, name: 'Polygon', icon: '⬡' },
];

const Wallet = () => {
  const navigate = useNavigate();
  const { address, isConnected, isConnecting } = useAccount();
  const { data: balance, isLoading: balanceLoading, refetch: refetchBalance } = useBalance({ 
    address,
    query: { refetchInterval: 10000 }
  });
  const { disconnect } = useDisconnect();
  const { connect, connectors, isPending, error: connectError } = useConnect();
  const chainId = useChainId();
  const { balance: brxBalance, transactions: brxTransactions, resetBalance } = useBRXToken();
  
  const [copied, setCopied] = useState(false);
  const [sendAmount, setSendAmount] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');

  // Get ETH price (mock)
  const ethPrice = 2000;
  const brxPrice = 1; // 1 BRX = $1 for demo

  // Calculate token values
  const ethBalance = parseFloat(balance?.formatted || '0');
  const ethValue = ethBalance * ethPrice;
  const brxValue = brxBalance * brxPrice;

  const tokens: Token[] = [
    {
      symbol: 'BRX',
      name: 'Brikx Token',
      balance: brxBalance.toLocaleString(),
      value: brxValue,
      logo: '◆',
      color: 'hsl(174, 60%, 51%)',
    },
    {
      symbol: balance?.symbol || 'ETH',
      name: 'Ethereum',
      balance: ethBalance.toFixed(4),
      value: ethValue,
      logo: '⟠',
      color: 'hsl(24, 95%, 53%)',
    },
  ];

  const totalValue = tokens.reduce((acc, token) => acc + token.value, 0);
  const chartData = tokens.filter(t => t.value > 0).map((token) => ({ 
    name: token.symbol, 
    value: token.value, 
    color: token.color 
  }));

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast({ title: 'Address copied!' });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSend = () => {
    if (!sendAmount || !recipientAddress) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    toast({ title: 'Transaction initiated', description: 'Confirm in your wallet' });
    setSendAmount('');
    setRecipientAddress('');
  };

  const handleConnect = (connectorId: number) => {
    const connector = connectors[connectorId];
    if (connector) {
      connect({ connector });
    }
  };

  // Refetch balance when address changes
  useEffect(() => {
    if (address) {
      refetchBalance();
    }
  }, [address, refetchBalance]);

  // Show error toast
  useEffect(() => {
    if (connectError) {
      toast({ 
        title: 'Connection Failed', 
        description: connectError.message || 'Could not connect wallet',
        variant: 'destructive' 
      });
    }
  }, [connectError]);

  const currentChain = SUPPORTED_CHAINS.find(c => c.id === chainId);

  // Only show loading when actively connecting (not on reconnecting)
  if (isConnecting && isPending) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 pt-28 pb-16 flex items-center justify-center">
          <Card className="glass-card p-10 text-center max-w-sm">
            <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
            <p className="text-muted-foreground">Connecting wallet...</p>
          </Card>
        </div>
      </div>
    );
  }

  // Not connected state
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 pt-28 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-md mx-auto"
          >
            <Card className="glass-card p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
                <WalletIcon className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-heading font-semibold mb-2">Connect Wallet</h1>
              <p className="text-muted-foreground text-sm mb-6">
                Connect your Web3 wallet to view balances and transactions.
              </p>

              {connectError && (
                <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{connectError.message || 'Connection failed'}</span>
                </div>
              )}

              <div className="space-y-3">
                {connectors.map((connector, index) => (
                  <Button
                    key={connector.id}
                    onClick={() => handleConnect(index)}
                    variant="outline"
                    className="w-full h-12 justify-start gap-3"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-lg">
                        {connector.name === 'MetaMask' ? '🦊' : 
                         connector.name === 'Coinbase Wallet' ? '🔵' : '🔗'}
                      </div>
                    )}
                    <span className="font-medium">{connector.name}</span>
                  </Button>
                ))}
              </div>

              <p className="text-xs text-muted-foreground mt-6">
                By connecting, you agree to the Terms of Service
              </p>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 pt-28 pb-16 max-w-5xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="glass-card p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <WalletIcon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                    <span className="text-xs text-muted-foreground">Connected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono">
                      {address?.slice(0, 6)}...{address?.slice(-4)}
                    </code>
                    <button onClick={copyAddress} className="text-muted-foreground hover:text-primary transition-colors">
                      {copied ? <CheckCircle2 className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Chain Selector */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 text-sm">
                  <span>{currentChain?.icon}</span>
                  <span className="text-muted-foreground">{currentChain?.name || 'Unknown'}</span>
                </div>
                
                <Button variant="ghost" size="sm" onClick={() => disconnect()} className="text-muted-foreground">
                  Disconnect
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-3 space-y-6">
            {/* BRX Balance Card */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="glass-card p-6 glow-effect">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-primary" />
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">BRX Token Balance</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={resetBalance} className="text-xs">
                    <RefreshCw className="w-3 h-3 mr-1" /> Reset Demo
                  </Button>
                </div>
                <h2 className="text-5xl font-heading font-bold gradient-text mb-1">
                  {brxBalance.toLocaleString()} BRX
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  ≈ ${brxValue.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </p>
                
                <div className="flex gap-3">
                  <Button className="flex-1 h-11" onClick={() => navigate('/marketplace')}>
                    <Coins className="w-4 h-4 mr-2" /> Buy Properties
                  </Button>
                  <Button variant="outline" className="flex-1 h-11" onClick={() => navigate('/dashboard')}>
                    View Portfolio
                  </Button>
                </div>
              </Card>
            </motion.div>

            {/* ETH Balance Card */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <Card className="glass-card p-6">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">ETH Balance</p>
                  {balanceLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                </div>
                <h2 className="text-3xl font-heading font-bold mb-1">
                  {ethBalance.toFixed(4)} {balance?.symbol || 'ETH'}
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  ≈ ${ethValue.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </p>
                
                <div className="flex gap-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="flex-1 h-11">
                        <Send className="w-4 h-4 mr-2" /> Send
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-card sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Send Tokens</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label>Amount ({balance?.symbol || 'ETH'})</Label>
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={sendAmount}
                            onChange={(e) => setSendAmount(e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground">
                            Available: {ethBalance.toFixed(4)} {balance?.symbol || 'ETH'}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label>Recipient Address</Label>
                          <Input
                            placeholder="0x..."
                            value={recipientAddress}
                            onChange={(e) => setRecipientAddress(e.target.value)}
                          />
                        </div>
                        <Button onClick={handleSend} className="w-full">
                          Confirm Send
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="flex-1 h-11">
                        <Download className="w-4 h-4 mr-2" /> Receive
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-card sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Receive Tokens</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <p className="text-sm text-muted-foreground">Share this address to receive tokens</p>
                        <div className="bg-muted/30 p-4 rounded-lg">
                          <code className="text-xs break-all">{address}</code>
                        </div>
                        <Button onClick={copyAddress} variant="outline" className="w-full">
                          <Copy className="w-4 h-4 mr-2" /> Copy Address
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </Card>
            </motion.div>

            {/* Tokens */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="glass-card p-6">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Assets</h3>
                <div className="space-y-3">
                  {tokens.map((token) => (
                    <div
                      key={token.symbol}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/20 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold"
                          style={{ backgroundColor: `${token.color}20`, color: token.color }}
                        >
                          {token.logo}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{token.name}</p>
                          <p className="text-xs text-muted-foreground">{token.symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">{token.balance}</p>
                        <p className="text-xs text-muted-foreground">
                          ${token.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Recent BRX Activity */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">BRX Transactions</h3>
                  <Button variant="ghost" size="sm" onClick={resetBalance} className="text-xs">
                    <RefreshCw className="w-3 h-3 mr-1" /> Reset
                  </Button>
                </div>
                {brxTransactions.length > 0 ? (
                  <div className="space-y-3">
                    {brxTransactions.slice(0, 5).map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-muted/20 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm ${
                            tx.type === 'purchase' ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-secondary'
                          }`}>
                            {tx.type === 'purchase' ? '↓' : '↑'}
                          </div>
                          <div>
                            <p className="font-medium text-sm capitalize">{tx.type}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[150px]">{tx.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-medium text-sm ${tx.type === 'purchase' ? 'text-destructive' : 'text-secondary'}`}>
                            {tx.type === 'purchase' ? '-' : '+'}{tx.amount.toLocaleString()} BRX
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(tx.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No BRX transactions yet</p>
                )}
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="glass-card p-6 lg:sticky lg:top-28">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Allocation</h3>
              {chartData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(240, 8%, 10%)',
                          border: '1px solid hsl(240, 6%, 20%)',
                          borderRadius: '8px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-3 mt-4">
                    {tokens.map((token) => (
                      <div key={token.symbol} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: token.color }} />
                          <span className="text-muted-foreground">{token.symbol}</span>
                        </div>
                        <span className="font-medium">
                          {totalValue > 0 ? ((token.value / totalValue) * 100).toFixed(1) : '0'}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-sm text-muted-foreground">No assets to display</p>
                </div>
              )}
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
