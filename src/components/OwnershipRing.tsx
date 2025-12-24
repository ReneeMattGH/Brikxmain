import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface OwnershipRingProps {
  userOwned: number;
  available: number;
  ownerHeld: number;
  total: number;
  size?: number;
}

export function OwnershipRing({ 
  userOwned, 
  available, 
  ownerHeld, 
  total,
  size = 240 
}: OwnershipRingProps) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setAnimated(true);
  }, [userOwned, available, ownerHeld]);

  const userPercentage = (userOwned / total) * 100;
  const availablePercentage = (available / total) * 100;
  const ownerPercentage = (ownerHeld / total) * 100;

  const radius = (size - 40) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeWidth = 32;

  // Calculate stroke offsets for each segment
  const userDashoffset = circumference - (userPercentage / 100) * circumference;
  const availableDashoffset = circumference - (availablePercentage / 100) * circumference;
  const ownerDashoffset = circumference - (ownerPercentage / 100) * circumference;

  // Calculate rotation angles to stack segments
  const userRotation = -90;
  const availableRotation = -90 + (userPercentage * 3.6);
  const ownerRotation = -90 + ((userPercentage + availablePercentage) * 3.6);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background circle */}
        <svg width={size} height={size} className="absolute inset-0">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth={strokeWidth}
            opacity={0.2}
          />
        </svg>

        {/* Owner holdings (bottom layer - gray) */}
        {ownerPercentage > 0 && (
          <motion.svg
            width={size}
            height={size}
            className="absolute inset-0"
            style={{ transform: `rotate(${ownerRotation}deg)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: animated ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={ownerDashoffset}
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: animated ? ownerDashoffset : circumference }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
            />
          </motion.svg>
        )}

        {/* Available fractions (middle layer - teal) */}
        {availablePercentage > 0 && (
          <motion.svg
            width={size}
            height={size}
            className="absolute inset-0"
            style={{ transform: `rotate(${availableRotation}deg)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: animated ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="hsl(var(--secondary))"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={availableDashoffset}
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: animated ? availableDashoffset : circumference }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
              style={{ filter: "drop-shadow(0 0 8px hsl(var(--secondary) / 0.5))" }}
            />
          </motion.svg>
        )}

        {/* User owned (top layer - orange gradient) */}
        {userPercentage > 0 && (
          <motion.svg
            width={size}
            height={size}
            className="absolute inset-0"
            style={{ transform: `rotate(${userRotation}deg)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: animated ? 1 : 0 }}
            transition={{ duration: 0.5 }}
          >
            <defs>
              <linearGradient id="userGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(var(--primary-glow))" />
              </linearGradient>
            </defs>
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="url(#userGradient)"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={userDashoffset}
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: animated ? userDashoffset : circumference }}
              transition={{ duration: 1, ease: "easeOut" }}
              style={{ filter: "drop-shadow(0 0 12px hsl(var(--primary) / 0.6))" }}
            />
          </motion.svg>
        )}

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.6, type: "spring" }}
            className="text-center"
          >
            <div className="text-4xl font-bold gradient-text">
              {((total - available) / total * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              Tokenized
            </div>
          </motion.div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-6 justify-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex items-center gap-2"
        >
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-primary to-primary-glow glow-effect" />
          <div className="text-sm">
            <div className="font-medium">You Own</div>
            <div className="text-muted-foreground">{userOwned} tokens ({userPercentage.toFixed(2)}%)</div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex items-center gap-2"
        >
          <div className="w-4 h-4 rounded-full bg-secondary" style={{ boxShadow: "0 0 8px hsl(var(--secondary) / 0.5)" }} />
          <div className="text-sm">
            <div className="font-medium">Available</div>
            <div className="text-muted-foreground">{available} tokens ({availablePercentage.toFixed(2)}%)</div>
          </div>
        </motion.div>
        
        {ownerPercentage > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="flex items-center gap-2"
          >
            <div className="w-4 h-4 rounded-full bg-muted" />
            <div className="text-sm">
              <div className="font-medium">Other Owners</div>
              <div className="text-muted-foreground">{ownerHeld} tokens ({ownerPercentage.toFixed(2)}%)</div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
