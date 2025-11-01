import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const ResidentsListScreen = ({ navigation }) => {
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchResidents = async () => {
    try {
      const q = query(collection(db, 'residents'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setResidents(data);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching residents:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchResidents();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchResidents();
  };

  const renderResident = ({ item }) => (
    <TouchableOpacity 
      style={styles.residentCard}
      onPress={() => navigation.navigate('ResidentDetail', { resident: item })}
      activeOpacity={0.7}
    >
      <View style={styles.residentHeader}>
        <Text style={styles.residentName}>{item.name}</Text>
        <View style={styles.houseBadge}>
          <Text style={styles.houseBadgeText}>#{item.houseNumber}</Text>
        </View>
      </View>
      <View style={styles.paymentStatusContainer}>
        <View style={styles.paymentChip}>
          <Text style={styles.paymentChipText}>
            💰 Pending: ₹{item.pendingAmount || 600} / ₹600
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#50C878" />
        <Text style={styles.loadingText}>Loading residents...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Residents Directory</Text>
        <Text style={styles.headerSubtitle}>Total: {residents.length} residents</Text>
      </View>

      <FlatList
        data={residents}
        keyExtractor={item => item.id}
        renderItem={renderResident}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#50C878']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyText}>No residents found</Text>
            <Text style={styles.emptySubtext}>Add residents from Admin Panel</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#50C878',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e8f5e9',
  },
  listContainer: {
    padding: 16,
  },
  residentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  residentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  residentName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  houseBadge: {
    backgroundColor: '#50C878',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  houseBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  paymentStatusContainer: {
    marginTop: 4,
  },
  paymentChip: {
    backgroundColor: '#FFF3CD',
    borderWidth: 1,
    borderColor: '#FFECB5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  paymentChipText: {
    color: '#856404',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
});

export default ResidentsListScreen;
