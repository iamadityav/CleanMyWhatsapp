import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Dimensions, 
  TouchableOpacity, 
  Animated,
  Alert
} from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
import Ionicons from 'react-native-vector-icons/Ionicons'; // or FontAwesome, Ionicons, etc.


const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [cleanupProgress, setCleanupProgress] = useState(0);
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [scanAnimation] = useState(new Animated.Value(0));
  const [progressAnimation] = useState(new Animated.Value(0));

  const sectionData = [
    {
      id: 'images',
      title: 'Images',
      subtitle: '1,248 files',
      size: '2.34 GB',
      count: 1248,
      icon: 'images',
      color: '#3B82F6',
      bgColor: '#EFF6FF'
    },
    {
      id: 'videos',
      title: 'Videos',
      subtitle: '437 files',
      size: '7.12 GB',
      count: 437,
      icon: 'videocam',
      color: '#8B5CF6',
      bgColor: '#F3E8FF'
    },
    {
      id: 'documents',
      title: 'Documents',
      subtitle: '892 files',
      size: '1.85 GB',
      count: 892,
      icon: 'document-text',
      color: '#F59E0B',
      bgColor: '#FEF3C7'
    },
    {
      id: 'others',
      title: 'Audio & Others',
      subtitle: '3,203 files',
      size: '0.35 GB',
      count: 3203,
      icon: 'folder',
      color: '#10B981',
      bgColor: '#D1FAE5'
    }
  ];

  const totalSize = sectionData.reduce((acc, item) => {
    const size = parseFloat(item.size.replace(' GB', ''));
    return acc + size;
  }, 0);

  const totalFiles = sectionData.reduce((acc, item) => acc + item.count, 0);

  const selectedSize = Array.from(selectedItems).reduce((acc, itemId) => {
    const item = sectionData.find(s => s.id === itemId);
    if (item) {
      const size = parseFloat(item.size.replace(' GB', ''));
      return acc + size;
    }
    return acc;
  }, 0);

  const startScanAnimation = () => {
    Animated.loop(
      Animated.timing(scanAnimation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  };

  const stopScanAnimation = () => {
    scanAnimation.stopAnimation();
    scanAnimation.setValue(0);
  };

  const handleScan = () => {
    setIsScanning(true);
    startScanAnimation();
    setTimeout(() => {
      setIsScanning(false);
      stopScanAnimation();
    }, 2000);
  };

  const handleItemToggle = (itemId) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  const handleCleanup = () => {
    if (selectedItems.size === 0) {
      Alert.alert('No Selection', 'Please select at least one category to clean.');
      return;
    }
    
    Alert.alert(
      'Confirm Cleanup',
      `This will free up ${selectedSize.toFixed(2)} GB of storage. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clean Up', onPress: startCleanup }
      ]
    );
  };

  const startCleanup = () => {
    setIsCleaningUp(true);
    setCleanupProgress(0);
    
    const interval = setInterval(() => {
      setCleanupProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsCleaningUp(false);
            setSelectedItems(new Set());
            setCleanupProgress(0);
            Alert.alert('Success!', `${selectedSize.toFixed(2)} GB of storage has been freed up.`);
          }, 500);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const spin = scanAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Clean My WhatsApp</Text>
        <Text style={styles.subtitle}>Free up storage space efficiently</Text>
      </View>

      {/* Storage Overview Card */}
      <View style={styles.storageCard}>
        <View style={styles.storageHeader}>
          <Text style={styles.storageTitle}>{totalSize.toFixed(2)} GB</Text>
          <Text style={styles.storageSubtitle}>of storage to clean up</Text>
          <Text style={styles.fileCount}>{totalFiles.toLocaleString()} files total</Text>
        </View>
        
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBackground}>
            <View 
              style={[
                styles.progressBarFill, 
                { width: `${Math.min((totalSize / 15) * 100, 100)}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressLabel}>Storage usage</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.scanButton]}
            onPress={handleScan}
            disabled={isScanning}
          >
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <Ionicons 
                name="refresh" 
                size={20} 
                color="#6B7280" 
              />
            </Animated.View>
            <Text style={styles.scanButtonText}>
              {isScanning ? 'Scanning...' : 'Scan Again'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.button, 
              styles.cleanButton,
              (selectedItems.size === 0 || isCleaningUp) && styles.disabledButton
            ]}
            onPress={handleCleanup}
            disabled={selectedItems.size === 0 || isCleaningUp}
          >
            <Ionicons 
              name={isCleaningUp ? "hourglass" : "trash"} 
              size={20} 
              color="white" 
            />
            <Text style={styles.cleanButtonText}>
              {isCleaningUp ? 'Cleaning...' : 'Clean Selected'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Selected Items Info */}
        {selectedItems.size > 0 && (
          <View style={styles.selectionInfo}>
            <Text style={styles.selectionText}>
              <Text style={styles.selectionBold}>{selectedItems.size}</Text> categories selected • 
              <Text style={styles.selectionBold}> {selectedSize.toFixed(2)} GB</Text> will be freed
            </Text>
          </View>
        )}

        {/* Cleanup Progress */}
        {isCleaningUp && (
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Cleaning Progress</Text>
              <Text style={styles.progressPercent}>{cleanupProgress}%</Text>
            </View>
            <View style={styles.cleanupProgressBackground}>
              <View 
                style={[
                  styles.cleanupProgressFill, 
                  { width: `${cleanupProgress}%` }
                ]} 
              />
            </View>
            {cleanupProgress === 100 && (
              <View style={styles.completedContainer}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                <Text style={styles.completedText}>Cleanup completed!</Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* File Type Cards */}
      <View style={styles.cardGrid}>
        {sectionData.map((section) => {
          const isSelected = selectedItems.has(section.id);
          
          return (
            <TouchableOpacity
              key={section.id}
              style={[
                styles.card,
                isSelected && styles.selectedCard,
                { backgroundColor: section.color }
              ]}
              onPress={() => handleItemToggle(section.id)}
              activeOpacity={0.8}
            >
              {/* Selection Indicator */}
              {isSelected && (
                <View style={styles.selectionIndicator}>
                  <Ionicons name="checkmark-circle" size={24} color="white" />
                </View>
              )}
              
              {/* Icon */}
              <View style={styles.cardIconContainer}>
                <Ionicons name={section.icon} size={32} color="white" />
              </View>
              
              {/* Content */}
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{section.title}</Text>
                <Text style={styles.cardSubtitle}>{section.subtitle}</Text>
                <Text style={styles.cardSize}>{section.size}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Quick Tips */}
      <View style={styles.tipsCard}>
        <View style={styles.tipsHeader}>
          <Ionicons name="bulb" size={20} color="#F59E0B" />
          <Text style={styles.tipsTitle}>Quick Tips</Text>
        </View>
        <Text style={styles.tipText}>• Select multiple categories for bulk cleanup</Text>
        <Text style={styles.tipText}>• Large videos take up the most space</Text>
        <Text style={styles.tipText}>• Scan regularly to keep storage optimized</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginVertical: 30,
    marginTop: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#065F46',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#059669',
  },
  storageCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  storageHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  storageTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#065F46',
  },
  storageSubtitle: {
    fontSize: 18,
    color: '#6B7280',
    marginVertical: 4,
  },
  fileCount: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: '#D1FAE5',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  progressLabel: {
    textAlign: 'center',
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    gap: 8,
  },
  scanButton: {
    backgroundColor: '#F3F4F6',
  },
  scanButtonText: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 16,
  },
  cleanButton: {
    backgroundColor: '#10B981',
  },
  cleanButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.5,
  },
  selectionInfo: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  selectionText: {
    fontSize: 14,
    color: '#065F46',
    textAlign: 'center',
  },
  selectionBold: {
    fontWeight: 'bold',
  },
  progressCard: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  cleanupProgressBackground: {
    height: 8,
    backgroundColor: '#BFDBFE',
    borderRadius: 4,
    overflow: 'hidden',
  },
  cleanupProgressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  completedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    width: width * 0.42,
    height: 160,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    position: 'relative',
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  selectedCard: {
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    transform: [{ scale: 1.02 }],
  },
  selectionIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
  },
  cardIconContainer: {
    marginBottom: 16,
  },
  cardContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  cardTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 4,
  },
  cardSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    marginBottom: 2,
  },
  cardSize: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
    fontWeight: '600',
  },
  tipsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 20,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tipsTitle: {
    fontWeight: '600',
    color: '#374151',
    fontSize: 16,
  },
  tipText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
});

export default HomeScreen;