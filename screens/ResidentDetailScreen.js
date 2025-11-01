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
} from 'react-native';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const ResidentDetailScreen = ({ route, navigation }) => {
  const { resident } = route.params;
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: resident.name || '',
    email: resident.email || '',
    phone: resident.phone || '',
    houseNumber: resident.houseNumber || '',
    address: resident.address || '',
    memberType: resident.memberType || 'Resident',
    bloodGroup: resident.bloodGroup || '',
    status: resident.status || 'Active',
    pendingAmount: resident.pendingAmount || '600',
  });
  const [members, setMembers] = useState(resident.members || []);
  const [showAddMember, setShowAddMember] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberForm, setMemberForm] = useState({
    name: '',
    age: '',
    relationship: '',
    bloodGroup: '',
    phone: '',
  });

  const handleUpdate = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.houseNumber.trim()) {
      const alertMsg = 'Please fill in all required fields (Name, Email, House Number)';
      if (typeof window !== 'undefined') {
        window.alert(alertMsg);
      } else {
        Alert.alert('Validation Error', alertMsg);
      }
      return;
    }

    try {
      setLoading(true);
      const residentRef = doc(db, 'residents', resident.id);
      await updateDoc(residentRef, {
        ...formData,
        members: members,
        updatedAt: new Date().toISOString(),
      });

      setLoading(false);
      setIsEditing(false);
      
      const successMsg = `✅ Updated successfully!\n\n${formData.name}'s information has been updated.`;
      if (typeof window !== 'undefined') {
        window.alert(successMsg);
      } else {
        Alert.alert('Success', successMsg);
      }
      
      navigation.goBack();
    } catch (error) {
      setLoading(false);
      console.error('Error updating resident:', error);
      const errorMsg = 'Failed to update resident information. Please try again.';
      if (typeof window !== 'undefined') {
        window.alert(errorMsg);
      } else {
        Alert.alert('Error', errorMsg);
      }
    }
  };

  const handleDelete = () => {
    const confirmMsg = `Are you sure you want to delete ${formData.name}?\n\nThis action cannot be undone.`;
    
    if (typeof window !== 'undefined') {
      if (window.confirm(confirmMsg)) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Delete Resident',
        confirmMsg,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: performDelete },
        ]
      );
    }
  };

  const performDelete = async () => {
    try {
      setLoading(true);
      const residentRef = doc(db, 'residents', resident.id);
      await deleteDoc(residentRef);
      
      setLoading(false);
      
      const successMsg = `${formData.name} has been removed from the residents list.`;
      if (typeof window !== 'undefined') {
        window.alert(successMsg);
      } else {
        Alert.alert('Deleted', successMsg);
      }
      
      navigation.goBack();
    } catch (error) {
      setLoading(false);
      console.error('Error deleting resident:', error);
      const errorMsg = 'Failed to delete resident. Please try again.';
      if (typeof window !== 'undefined') {
        window.alert(errorMsg);
      } else {
        Alert.alert('Error', errorMsg);
      }
    }
  };

  const handleAddMember = () => {
    if (!memberForm.name.trim()) {
      const alertMsg = 'Please enter member name';
      if (typeof window !== 'undefined') {
        window.alert(alertMsg);
      } else {
        Alert.alert('Validation Error', alertMsg);
      }
      return;
    }

    const newMember = {
      id: Date.now().toString(),
      ...memberForm,
    };

    setMembers([...members, newMember]);
    setMemberForm({ name: '', age: '', relationship: '', bloodGroup: '', phone: '' });
    setShowAddMember(false);
  };

  const handleEditMember = (member) => {
    setEditingMemberId(member.id);
    setMemberForm({
      name: member.name,
      age: member.age,
      relationship: member.relationship,
      bloodGroup: member.bloodGroup,
      phone: member.phone,
    });
    setShowAddMember(true);
  };

  const handleUpdateMember = () => {
    if (!memberForm.name.trim()) {
      const alertMsg = 'Please enter member name';
      if (typeof window !== 'undefined') {
        window.alert(alertMsg);
      } else {
        Alert.alert('Validation Error', alertMsg);
      }
      return;
    }

    setMembers(members.map(m => 
      m.id === editingMemberId 
        ? { ...m, ...memberForm }
        : m
    ));
    setMemberForm({ name: '', age: '', relationship: '', bloodGroup: '', phone: '' });
    setEditingMemberId(null);
    setShowAddMember(false);
  };

  const handleDeleteMember = (memberId) => {
    const confirmMsg = 'Are you sure you want to remove this member?';
    
    if (typeof window !== 'undefined') {
      if (window.confirm(confirmMsg)) {
        setMembers(members.filter(m => m.id !== memberId));
      }
    } else {
      Alert.alert(
        'Delete Member',
        confirmMsg,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Delete', 
            style: 'destructive', 
            onPress: () => setMembers(members.filter(m => m.id !== memberId))
          },
        ]
      );
    }
  };

  const cancelMemberForm = () => {
    setMemberForm({ name: '', age: '', relationship: '', bloodGroup: '', phone: '' });
    setEditingMemberId(null);
    setShowAddMember(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Resident Details</Text>
        <Text style={styles.headerSubtitle}>
          {isEditing ? 'Edit Mode' : 'View Mode'}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{formData.name}</Text>
            <View style={[styles.statusBadge, formData.status === 'Active' ? styles.statusActive : styles.statusInactive]}>
              <Text style={styles.statusText}>{formData.status}</Text>
            </View>
          </View>
          <View style={styles.houseBadgeContainer}>
            <Text style={styles.houseBadgeLabel}>MORA No.</Text>
            <Text style={styles.houseBadgeNumber}>#{formData.houseNumber}</Text>
          </View>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={isEditing}
              placeholder="Enter full name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address *</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              editable={isEditing}
              placeholder="Enter email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              editable={isEditing}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>House Number (MORA No.) *</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={formData.houseNumber}
              onChangeText={(text) => setFormData({ ...formData, houseNumber: text })}
              editable={isEditing}
              placeholder="Enter house number"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={[styles.input, styles.textArea, !isEditing && styles.inputDisabled]}
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              editable={isEditing}
              placeholder="Enter address"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Blood Group</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={formData.bloodGroup}
              onChangeText={(text) => setFormData({ ...formData, bloodGroup: text.toUpperCase() })}
              editable={isEditing}
              placeholder="Enter blood group (e.g., A+, B-, O+)"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Member Type</Text>
            <View style={styles.radioGroup}>
              {['Resident', 'Tenant', 'Owner'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.radioButton,
                    formData.memberType === type && styles.radioButtonSelected,
                    !isEditing && styles.radioButtonDisabled,
                  ]}
                  onPress={() => isEditing && setFormData({ ...formData, memberType: type })}
                  disabled={!isEditing}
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

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.radioGroup}>
              {['Active', 'Inactive'].map((statusType) => (
                <TouchableOpacity
                  key={statusType}
                  style={[
                    styles.radioButton,
                    formData.status === statusType && styles.radioButtonSelected,
                    !isEditing && styles.radioButtonDisabled,
                  ]}
                  onPress={() => isEditing && setFormData({ ...formData, status: statusType })}
                  disabled={!isEditing}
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

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pending Payment Amount (₹)</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={formData.pendingAmount}
              onChangeText={(text) => setFormData({ ...formData, pendingAmount: text })}
              editable={isEditing}
              placeholder="Enter pending amount (out of ₹600)"
              keyboardType="numeric"
            />
            <Text style={styles.helperText}>Total Amount: ₹600</Text>
          </View>
        </View>

        {/* Family Members Section */}
        <View style={styles.membersSection}>
          <View style={styles.membersSectionHeader}>
            <Text style={styles.membersSectionTitle}>Family Members ({members.length})</Text>
            <TouchableOpacity
              style={styles.addMemberButton}
              onPress={() => setShowAddMember(true)}
            >
              <Text style={styles.addMemberButtonText}>+ Add Member</Text>
            </TouchableOpacity>
          </View>

          {showAddMember && (
            <View style={styles.memberForm}>
              <Text style={styles.memberFormTitle}>
                {editingMemberId ? 'Edit Member' : 'Add New Member'}
              </Text>
              
              <TextInput
                style={styles.memberInput}
                placeholder="Name *"
                value={memberForm.name}
                onChangeText={(text) => setMemberForm({ ...memberForm, name: text })}
              />
              
              <TextInput
                style={styles.memberInput}
                placeholder="Age"
                value={memberForm.age}
                onChangeText={(text) => setMemberForm({ ...memberForm, age: text })}
                keyboardType="numeric"
              />
              
              <TextInput
                style={styles.memberInput}
                placeholder="Relationship (e.g., Spouse, Son, Daughter)"
                value={memberForm.relationship}
                onChangeText={(text) => setMemberForm({ ...memberForm, relationship: text })}
              />
              
              <TextInput
                style={styles.memberInput}
                placeholder="Blood Group"
                value={memberForm.bloodGroup}
                onChangeText={(text) => setMemberForm({ ...memberForm, bloodGroup: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              
              <TextInput
                style={styles.memberInput}
                placeholder="Phone Number"
                value={memberForm.phone}
                onChangeText={(text) => setMemberForm({ ...memberForm, phone: text })}
                keyboardType="phone-pad"
              />

              <View style={styles.memberFormButtons}>
                <TouchableOpacity
                  style={styles.memberSaveButton}
                  onPress={editingMemberId ? handleUpdateMember : handleAddMember}
                >
                  <Text style={styles.memberSaveButtonText}>
                    {editingMemberId ? 'Update' : 'Add'}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.memberCancelButton}
                  onPress={cancelMemberForm}
                >
                  <Text style={styles.memberCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {members.length === 0 ? (
            <View style={styles.emptyMembers}>
              <Text style={styles.emptyMembersText}>No family members added yet</Text>
            </View>
          ) : (
            <View style={styles.membersTable}>
              {members.map((member) => (
                <View key={member.id} style={styles.memberRow}>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberDetails}>
                      {member.age && `${member.age} yrs`}
                      {member.age && member.relationship && ' • '}
                      {member.relationship}
                    </Text>
                    {member.bloodGroup && (
                      <Text style={styles.memberDetails}>🩸 {member.bloodGroup}</Text>
                    )}
                    {member.phone && (
                      <Text style={styles.memberDetails}>📞 {member.phone}</Text>
                    )}
                  </View>
                  <View style={styles.memberActions}>
                    <TouchableOpacity
                      style={styles.memberEditButton}
                      onPress={() => handleEditMember(member)}
                    >
                      <Text style={styles.memberEditButtonText}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.memberDeleteButton}
                      onPress={() => handleDeleteMember(member.id)}
                    >
                      <Text style={styles.memberDeleteButtonText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#50C878" />
            <Text style={styles.loadingText}>
              {isEditing ? 'Updating...' : 'Deleting...'}
            </Text>
          </View>
        ) : (
          <View style={styles.buttonContainer}>
            {!isEditing ? (
              <>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => setIsEditing(true)}
                >
                  <Text style={styles.editButtonText}>✏️ Edit Details</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDelete}
                >
                  <Text style={styles.deleteButtonText}>🗑️ Delete Resident</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleUpdate}
                >
                  <Text style={styles.saveButtonText}>💾 Save Changes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setIsEditing(false);
                    setFormData({
                      name: resident.name || '',
                      email: resident.email || '',
                      phone: resident.phone || '',
                      houseNumber: resident.houseNumber || '',
                      address: resident.address || '',
                      memberType: resident.memberType || 'Resident',
                      bloodGroup: resident.bloodGroup || '',
                      status: resident.status || 'Active',
                      pendingAmount: resident.pendingAmount || '600',
                    });
                  }}
                >
                  <Text style={styles.cancelButtonText}>✖️ Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        <View style={styles.spacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#9B59B6',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  backButton: {
    marginBottom: 10,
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
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusActive: {
    backgroundColor: '#50C878',
  },
  statusInactive: {
    backgroundColor: '#FF6B6B',
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  houseBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 10,
  },
  houseBadgeLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  houseBadgeNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#9B59B6',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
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
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#333',
  },
  inputDisabled: {
    backgroundColor: '#f8f8f8',
    color: '#666',
  },
  textArea: {
    height: 80,
    paddingTop: 12,
    textAlignVertical: 'top',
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
    borderColor: '#9B59B6',
    backgroundColor: '#f3e5f5',
  },
  radioButtonDisabled: {
    opacity: 0.6,
  },
  radioButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  radioButtonTextSelected: {
    color: '#9B59B6',
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
    fontStyle: 'italic',
  },
  membersSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  membersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  membersSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addMemberButton: {
    backgroundColor: '#9B59B6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addMemberButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  memberForm: {
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  memberFormTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  memberInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  memberFormButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  memberSaveButton: {
    flex: 1,
    height: 44,
    backgroundColor: '#50C878',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberSaveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  memberCancelButton: {
    flex: 1,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberCancelButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyMembers: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyMembersText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  membersTable: {
    gap: 12,
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  memberDetails: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  memberActions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 12,
  },
  memberEditButton: {
    width: 36,
    height: 36,
    backgroundColor: '#4A90E2',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberEditButtonText: {
    fontSize: 16,
  },
  memberDeleteButton: {
    width: 36,
    height: 36,
    backgroundColor: '#FF6B6B',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberDeleteButtonText: {
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: 20,
    gap: 12,
  },
  editButton: {
    height: 54,
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    height: 54,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    height: 54,
    backgroundColor: '#50C878',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#50C878',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    height: 54,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#999',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#999',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  spacing: {
    height: 40,
  },
});

export default ResidentDetailScreen;
