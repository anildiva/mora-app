import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const AdminScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    houseNumber: '',
    address: '',
    memberType: 'Resident',
    bloodGroup: '',
    status: 'Active',
    pendingAmount: '600',
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.houseNumber) {
      Alert.alert('Validation Error', 'Name, email, and house number are required');
      return;
    }

    setLoading(true);
    
    try {
      await addDoc(collection(db, 'residents'), {
        ...formData,
        createdAt: new Date(),
      });
      
      setLoading(false);
      
      // Show success popup
      if (typeof window !== 'undefined' && window.alert) {
        window.alert('Success! ✅\n\nResident added successfully!\n\nName: ' + formData.name + '\nHouse No: ' + formData.houseNumber);
      } else {
        Alert.alert(
          'Success! ✅',
          `Resident added successfully!\n\nName: ${formData.name}\nHouse No: ${formData.houseNumber}`,
          [{ text: 'OK' }]
        );
      }
      
      // Clear form
      setFormData({
        name: '',
        email: '',
        phone: '',
        houseNumber: '',
        address: '',
        memberType: 'Resident',
        bloodGroup: '',
        status: 'Active',
        pendingAmount: '600',
      });
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', error.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <Text style={styles.headerSubtitle}>Add New Resident</Text>
      </View>

      <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder='Enter full name'
            placeholderTextColor='#999'
            value={formData.name}
            onChangeText={value => handleInputChange('name', value)}
            editable={!loading}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Email Address *</Text>
          <TextInput
            style={styles.input}
            placeholder='Enter email address'
            placeholderTextColor='#999'
            value={formData.email}
            onChangeText={value => handleInputChange('email', value)}
            keyboardType='email-address'
            autoCapitalize='none'
            editable={!loading}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder='Enter phone number'
            placeholderTextColor='#999'
            value={formData.phone}
            onChangeText={value => handleInputChange('phone', value)}
            keyboardType='phone-pad'
            editable={!loading}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>House Number (MORA No.) *</Text>
          <TextInput
            style={styles.input}
            placeholder='Enter house/MORA number'
            placeholderTextColor='#999'
            value={formData.houseNumber}
            onChangeText={value => handleInputChange('houseNumber', value)}
            editable={!loading}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Address</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder='Enter residential address'
            placeholderTextColor='#999'
            value={formData.address}
            onChangeText={value => handleInputChange('address', value)}
            multiline
            numberOfLines={3}
            editable={!loading}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Blood Group</Text>
          <TextInput
            style={styles.input}
            placeholder='Enter blood group (e.g., A+, B-, O+)'
            placeholderTextColor='#999'
            value={formData.bloodGroup}
            onChangeText={(text) => setFormData({ ...formData, bloodGroup: text.toUpperCase() })}
            autoCapitalize='characters'
            editable={!loading}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Member Type</Text>
          <View style={styles.radioGroup}>
            {['Resident', 'Tenant', 'Owner'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.radioButton,
                  formData.memberType === type && styles.radioButtonSelected,
                ]}
                onPress={() => setFormData({ ...formData, memberType: type })}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.radioButtonText,
                    formData.memberType === type && styles.radioButtonTextSelected,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.radioGroup}>
            {['Active', 'Inactive'].map((statusType) => (
              <TouchableOpacity
                key={statusType}
                style={[
                  styles.radioButton,
                  formData.status === statusType && styles.radioButtonSelected,
                ]}
                onPress={() => setFormData({ ...formData, status: statusType })}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.radioButtonText,
                    formData.status === statusType && styles.radioButtonTextSelected,
                  ]}
                >
                  {statusType}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Pending Payment Amount (₹)</Text>
          <TextInput
            style={styles.input}
            placeholder='Enter pending amount (e.g., 600)'
            placeholderTextColor='#999'
            value={formData.pendingAmount}
            onChangeText={(text) => setFormData({ ...formData, pendingAmount: text })}
            keyboardType='numeric'
            editable={!loading}
          />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#50C878" />
            <Text style={styles.loadingText}>Adding resident...</Text>
          </View>
        ) : (
          <>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Add Resident</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.viewListButton} 
              onPress={() => navigation.navigate('ResidentsList')}
            >
              <Text style={styles.viewListButtonText}>📖 View Residents Directory</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.spacing} />
      </ScrollView>
    </KeyboardAvoidingView>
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
  formContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  textArea: {
    height: 90,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  submitButton: {
    height: 54,
    backgroundColor: '#50C878',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#50C878',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 30,
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  radioButton: {
    flex: 1,
    height: 44,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  radioButtonSelected: {
    borderColor: '#50C878',
    backgroundColor: '#e8f5e9',
  },
  radioButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  radioButtonTextSelected: {
    color: '#50C878',
  },
  viewListButton: {
    height: 54,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#50C878',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  viewListButtonText: {
    color: '#50C878',
    fontSize: 16,
    fontWeight: 'bold',
  },
  spacing: {
    height: 40,
  },
});

export default AdminScreen;
