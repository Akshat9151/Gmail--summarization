// Email Summarizer Frontend JavaScript

class EmailSummarizer {
    constructor() {
        this.apiBase = '';
        this.currentEmail = null;
        this.emails = [];
        this.isAuthenticated = false;
        
        this.initializeElements();
        this.bindEvents();
        this.checkAuthStatus();
    }

    initializeElements() {
        // Authentication elements
        this.authBtn = document.getElementById('authBtn');
        this.authStatus = document.getElementById('authStatus');
        
        // Search and filter elements
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.filterButtons = document.querySelectorAll('[data-filter]');
        
        // Email list elements
        this.emailList = document.getElementById('emailList');
        this.emailListLoading = document.getElementById('emailListLoading');
        
        // Email content elements
        this.emailContent = document.getElementById('emailContent');
        this.emailLoading = document.getElementById('emailLoading');
        
        // Summary elements
        this.summaryContent = document.getElementById('summaryContent');
        this.summaryType = document.getElementById('summaryType');
        this.summarizeBtn = document.getElementById('summarizeBtn');
        
        // Edit elements
        this.editSection = document.getElementById('editSection');
        this.editInstruction = document.getElementById('editInstruction');
        this.applyEditBtn = document.getElementById('applyEditBtn');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
        
        // Batch elements
        this.batchSummarizeBtn = document.getElementById('batchSummarizeBtn');
        this.exportBtn = document.getElementById('exportBtn');
        
        // Modal elements
        this.uploadModal = document.getElementById('uploadModal');
        this.closeModal = document.getElementById('closeModal');
        this.uploadDropZone = document.getElementById('uploadDropZone');
        this.credentialsFile = document.getElementById('credentialsFile');
        this.uploadStatus = document.getElementById('uploadStatus');
        
        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        // Authentication
        this.authBtn.addEventListener('click', () => this.handleAuth());
        
        // Search and filter
        this.searchBtn.addEventListener('click', () => this.searchEmails());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchEmails();
        });
        
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', () => this.filterEmails(btn.dataset.filter));
        });
        
        // Summary
        this.summarizeBtn.addEventListener('click', () => this.summarizeEmail());
        this.summaryType.addEventListener('change', () => {
            if (this.currentEmail) this.summarizeEmail();
        });
        
        // Edit
        this.applyEditBtn.addEventListener('click', () => this.applyEdit());
        this.cancelEditBtn.addEventListener('click', () => this.cancelEdit());
        
        // Batch operations
        this.batchSummarizeBtn.addEventListener('click', () => this.batchSummarize());
        this.exportBtn.addEventListener('click', () => this.exportSummaries());
        
        // Modal
        this.closeModal.addEventListener('click', () => this.closeModal());
        this.uploadDropZone.addEventListener('click', () => this.credentialsFile.click());
        this.credentialsFile.addEventListener('change', (e) => this.handleFileUpload(e));
        
        // Drag and drop
        this.uploadDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadDropZone.style.background = 'rgba(102, 126, 234, 0.1)';
        });
        
        this.uploadDropZone.addEventListener('dragleave', () => {
            this.uploadDropZone.style.background = '';
        });
        
        this.uploadDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadDropZone.style.background = '';
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileUpload({ target: { files } });
            }
        });
    }

    async checkAuthStatus() {
        try {
            const response = await fetch(`${this.apiBase}/health`);
            const data = await response.json();
            
            if (data.gmail_authenticated) {
                this.setAuthStatus(true);
                await this.loadEmails();
            } else {
                this.setAuthStatus(false);
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
            this.setAuthStatus(false);
        }
    }

    async handleAuth() {
        try {
            this.showLoading(this.authBtn);
            
            const response = await fetch(`${this.apiBase}/auth/gmail`, {
                method: 'POST'
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.setAuthStatus(true);
                this.showToast('Successfully connected to Gmail!', 'success');
                await this.loadEmails();
            } else {
                // If authentication fails, show upload modal
                this.uploadModal.style.display = 'block';
            }
        } catch (error) {
            console.error('Authentication error:', error);
            this.showToast('Authentication failed. Please upload credentials.', 'error');
            this.uploadModal.style.display = 'block';
        } finally {
            this.hideLoading(this.authBtn);
        }
    }

    setAuthStatus(authenticated) {
        this.isAuthenticated = authenticated;
        
        if (authenticated) {
            this.authBtn.innerHTML = '<i class="fas fa-check"></i> Connected';
            this.authBtn.disabled = true;
            this.authStatus.className = 'auth-status connected';
            this.authStatus.textContent = 'Connected to Gmail';
            this.enableControls();
        } else {
            this.authBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Connect Gmail';
            this.authBtn.disabled = false;
            this.authStatus.className = 'auth-status disconnected';
            this.authStatus.textContent = 'Not connected';
            this.disableControls();
        }
    }

    enableControls() {
        this.searchInput.disabled = false;
        this.searchBtn.disabled = false;
        this.filterButtons.forEach(btn => btn.disabled = false);
        this.batchSummarizeBtn.disabled = false;
    }

    disableControls() {
        this.searchInput.disabled = true;
        this.searchBtn.disabled = true;
        this.filterButtons.forEach(btn => btn.disabled = true);
        this.batchSummarizeBtn.disabled = true;
        this.summarizeBtn.disabled = true;
    }

    async loadEmails(filter = 'all') {
        try {
            this.showLoading(this.emailListLoading);
            
            let endpoint = `${this.apiBase}/emails`;
            if (filter === 'important') {
                endpoint = `${this.apiBase}/emails/important`;
            } else if (filter === 'unread') {
                endpoint = `${this.apiBase}/emails/unread`;
            }
            
            const response = await fetch(endpoint);
            const data = await response.json();
            
            if (response.ok) {
                this.emails = data.emails;
                this.renderEmailList();
            } else {
                throw new Error(data.detail || 'Failed to load emails');
            }
        } catch (error) {
            console.error('Error loading emails:', error);
            this.showToast('Failed to load emails', 'error');
        } finally {
            this.hideLoading(this.emailListLoading);
        }
    }

    renderEmailList() {
        this.emailList.innerHTML = '';
        
        if (this.emails.length === 0) {
            this.emailList.innerHTML = `
                <div class="placeholder">
                    <i class="fas fa-inbox"></i>
                    <p>No emails found</p>
                </div>
            `;
            return;
        }
        
        this.emails.forEach(email => {
            const emailItem = document.createElement('div');
            emailItem.className = 'email-item';
            emailItem.dataset.emailId = email.id;
            
            emailItem.innerHTML = `
                <div class="email-header">
                    <div>
                        <div class="email-from">${this.truncateText(email.from, 25)}</div>
                        <div class="email-subject">${email.subject || 'No Subject'}</div>
                    </div>
                    <div class="email-date">${this.formatDate(email.date)}</div>
                </div>
                <div class="email-snippet">${email.snippet || 'No preview available'}</div>
                <div class="email-meta">
                    ${email.labelIds.includes('UNREAD') ? '<span class="unread-badge">Unread</span>' : ''}
                    ${email.labelIds.includes('IMPORTANT') ? '<span class="important-badge">Important</span>' : ''}
                </div>
            `;
            
            emailItem.addEventListener('click', () => this.selectEmail(email));
            this.emailList.appendChild(emailItem);
        });
    }

    async selectEmail(email) {
        try {
            // Update UI selection
            document.querySelectorAll('.email-item').forEach(item => {
                item.classList.remove('selected');
            });
            document.querySelector(`[data-email-id="${email.id}"]`).classList.add('selected');
            
            this.currentEmail = email;
            this.showEmailContent(email);
            this.summarizeBtn.disabled = false;
            
            // Clear previous summary
            this.summaryContent.innerHTML = `
                <div class="placeholder">
                    <i class="fas fa-robot"></i>
                    <p>Click "Summarize" to generate AI summary</p>
                </div>
            `;
            
        } catch (error) {
            console.error('Error selecting email:', error);
            this.showToast('Failed to load email', 'error');
        }
    }

    showEmailContent(email) {
        this.emailContent.innerHTML = `
            <div class="email-details">
                <div class="email-detail">
                    <h4>From:</h4>
                    <p>${email.from || 'Unknown'}</p>
                </div>
                <div class="email-detail">
                    <h4>To:</h4>
                    <p>${email.to || 'Unknown'}</p>
                </div>
                ${email.cc ? `
                    <div class="email-detail">
                        <h4>Cc:</h4>
                        <p>${email.cc}</p>
                    </div>
                ` : ''}
                <div class="email-detail">
                    <h4>Subject:</h4>
                    <p>${email.subject || 'No Subject'}</p>
                </div>
                <div class="email-detail">
                    <h4>Date:</h4>
                    <p>${email.date || 'Unknown'}</p>
                </div>
                ${email.attachments && email.attachments.length > 0 ? `
                    <div class="email-detail">
                        <h4>Attachments:</h4>
                        <p>${email.attachments.map(att => att.filename).join(', ')}</p>
                    </div>
                ` : ''}
                <div class="email-detail">
                    <h4>Body:</h4>
                    <p>${email.body || 'No body content available'}</p>
                </div>
            </div>
        `;
    }

    async summarizeEmail() {
        if (!this.currentEmail) return;
        
        try {
            this.showLoading(this.summarizeBtn);
            
            const response = await fetch(`${this.apiBase}/summarize`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email_data: this.currentEmail,
                    summary_type: this.summaryType.value
                })
            });
            
            const summary = await response.json();
            
            if (response.ok) {
                this.showSummary(summary);
                this.showToast('Summary generated successfully!', 'success');
            } else {
                throw new Error(summary.detail || 'Failed to generate summary');
            }
        } catch (error) {
            console.error('Error summarizing email:', error);
            this.showToast('Failed to generate summary', 'error');
        } finally {
            this.hideLoading(this.summarizeBtn);
        }
    }

    showSummary(summary) {
        let html = `
            <div class="summary-info">
                <div class="summary-meta">
                    <span><strong>Type:</strong> ${summary.type}</span>
                    <span><strong>Length:</strong> ${summary.summary_length} chars</span>
                </div>
            </div>
        `;
        
        if (summary.type === 'bullet' && summary.bullet_points && summary.bullet_points.length > 0) {
            html += '<ul class="bullet-points">';
            summary.bullet_points.forEach(point => {
                html += `<li>${point}</li>`;
            });
            html += '</ul>';
        } else {
            html += `<div class="summary-text">${summary.summary}</div>`;
        }
        
        html += `
            <div class="summary-actions">
                <button class="btn btn-secondary" onclick="emailSummarizer.showEditSection()">
                    <i class="fas fa-edit"></i> Edit Summary
                </button>
            </div>
        `;
        
        this.summaryContent.innerHTML = html;
    }

    showEditSection() {
        this.editSection.style.display = 'block';
        this.editInstruction.focus();
    }

    cancelEdit() {
        this.editSection.style.display = 'none';
        this.editInstruction.value = '';
    }

    async applyEdit() {
        if (!this.currentEmail || !this.editInstruction.value.trim()) return;
        
        try {
            this.showLoading(this.applyEditBtn);
            
            const currentSummary = this.summaryContent.querySelector('.summary-text')?.textContent || 
                                 Array.from(this.summaryContent.querySelectorAll('.bullet-points li'))
                                      .map(li => li.textContent)
                                      .join(' ');
            
            const formData = new FormData();
            formData.append('original_summary', currentSummary);
            formData.append('edit_instruction', this.editInstruction.value);
            
            const response = await fetch(`${this.apiBase}/summarize/edit`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (response.ok) {
                // Update summary with edited version
                const summaryElement = this.summaryContent.querySelector('.summary-text');
                if (summaryElement) {
                    summaryElement.textContent = result.edited_summary;
                }
                
                this.cancelEdit();
                this.showToast('Summary updated successfully!', 'success');
            } else {
                throw new Error(result.detail || 'Failed to edit summary');
            }
        } catch (error) {
            console.error('Error editing summary:', error);
            this.showToast('Failed to edit summary', 'error');
        } finally {
            this.hideLoading(this.applyEditBtn);
        }
    }

    async searchEmails() {
        const query = this.searchInput.value.trim();
        if (!query) {
            await this.loadEmails();
            return;
        }
        
        try {
            this.showLoading(this.emailListLoading);
            
            const response = await fetch(`${this.apiBase}/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (response.ok) {
                this.emails = data.emails;
                this.renderEmailList();
                this.showToast(`Found ${data.count} emails matching "${query}"`, 'info');
            } else {
                throw new Error(data.detail || 'Search failed');
            }
        } catch (error) {
            console.error('Error searching emails:', error);
            this.showToast('Search failed', 'error');
        } finally {
            this.hideLoading(this.emailListLoading);
        }
    }

    async filterEmails(filter) {
        // Update button states
        this.filterButtons.forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-outline');
        });
        event.target.classList.remove('btn-outline');
        event.target.classList.add('btn-primary');
        
        await this.loadEmails(filter);
    }

    async batchSummarize() {
        if (this.emails.length === 0) {
            this.showToast('No emails to summarize', 'error');
            return;
        }
        
        try {
            this.showLoading(this.batchSummarizeBtn);
            
            const response = await fetch(`${this.apiBase}/summarize/batch`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    emails: this.emails.slice(0, 10), // Limit to 10 emails
                    summary_type: 'short'
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showToast(`Successfully summarized ${data.count} emails!`, 'success');
                this.exportBtn.disabled = false;
            } else {
                throw new Error(data.detail || 'Batch summarization failed');
            }
        } catch (error) {
            console.error('Error in batch summarization:', error);
            this.showToast('Batch summarization failed', 'error');
        } finally {
            this.hideLoading(this.batchSummarizeBtn);
        }
    }

    async exportSummaries() {
        // Create a simple text export
        let exportText = "Email Summaries\n" + "=".repeat(50) + "\n\n";
        
        this.emails.forEach((email, index) => {
            exportText += `Email ${index + 1}\n`;
            exportText += `From: ${email.from}\n`;
            exportText += `Subject: ${email.subject}\n`;
            exportText += `Date: ${email.date}\n`;
            exportText += `Snippet: ${email.snippet}\n`;
            exportText += "-".repeat(30) + "\n\n";
        });
        
        // Create download link
        const blob = new Blob([exportText], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'email_summaries.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        this.showToast('Summaries exported successfully!', 'success');
    }

    async handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!file.name.endsWith('.json')) {
            this.showToast('Please upload a JSON file', 'error');
            return;
        }
        
        try {
            this.showLoading(this.uploadStatus);
            
            const formData = new FormData();
            formData.append('file', file);
            
            const response = await fetch(`${this.apiBase}/upload/credentials`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (response.ok) {
                this.uploadStatus.innerHTML = '<div class="success">Credentials uploaded successfully!</div>';
                this.showToast('Credentials uploaded! Please try connecting again.', 'success');
                
                setTimeout(() => {
                    this.closeModal();
                    this.handleAuth();
                }, 2000);
            } else {
                throw new Error(result.detail || 'Upload failed');
            }
        } catch (error) {
            console.error('Error uploading credentials:', error);
            this.uploadStatus.innerHTML = '<div class="error">Upload failed. Please try again.</div>';
            this.showToast('Upload failed', 'error');
        } finally {
            this.hideLoading(this.uploadStatus);
        }
    }

    closeModal() {
        this.uploadModal.style.display = 'none';
        this.credentialsFile.value = '';
        this.uploadStatus.innerHTML = '';
    }

    // Utility functions
    showLoading(element) {
        if (element.tagName === 'BUTTON') {
            element.disabled = true;
            element.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        } else {
            element.style.display = 'block';
        }
    }

    hideLoading(element) {
        if (element.tagName === 'BUTTON') {
            element.disabled = false;
            // Restore original button text (you may need to store this)
            if (element === this.authBtn) {
                element.innerHTML = '<i class="fas fa-sign-in-alt"></i> Connect Gmail';
            } else if (element === this.summarizeBtn) {
                element.innerHTML = '<i class="fas fa-magic"></i> Summarize';
            } else if (element === this.batchSummarizeBtn) {
                element.innerHTML = '<i class="fas fa-layer-group"></i> Summarize All';
            }
        } else {
            element.style.display = 'none';
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                    type === 'error' ? 'exclamation-circle' : 'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        this.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                this.toastContainer.removeChild(toast);
            }, 300);
        }, 3000);
    }

    truncateText(text, maxLength) {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    formatDate(dateString) {
        if (!dateString) return 'Unknown';
        
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffTime = Math.abs(now - date);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) {
                return 'Today';
            } else if (diffDays === 1) {
                return 'Yesterday';
            } else if (diffDays < 7) {
                return `${diffDays} days ago`;
            } else {
                return date.toLocaleDateString();
            }
        } catch (error) {
            return dateString;
        }
    }
}

async function loadEmails() {
    try {
        // Show loading
        document.getElementById('loading').style.display = 'block';
        document.getElementById('loadEmailsBtn').disabled = true;

        console.log('🔄 Starting Gmail authentication...');
        
        // First authenticate with Gmail
        const authRes = await fetch("http://127.0.0.1:8000/api/auth/gmail", {
            method: "POST"
        });
        
        console.log('🔐 Auth response status:', authRes.status);
        
        if (!authRes.ok) {
            const authError = await authRes.text();
            console.error('❌ Auth error:', authError);
            throw new Error(`Auth ${authRes.status}: ${authError}`);
        }
        
        const authData = await authRes.json();
        console.log('✅ Gmail authenticated:', authData);
        
        console.log('🔄 Loading emails from backend...');
        
        // Then load emails
        const res = await fetch("http://127.0.0.1:8000/api/emails");
        
        console.log('📡 Response status:', res.status);
        
        if (!res.ok) {
            const errorText = await res.text();
            console.error('❌ Backend error:', errorText);
            throw new Error(`HTTP ${res.status}: ${errorText}`);
        }
        
        const data = await res.json();
        console.log('📧 Emails received:', data);

        const container = document.getElementById("emails");
        container.innerHTML = "";

        if (!data.emails || data.emails.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No emails found. Try checking your Gmail account.</p>';
            return;
        }

        data.emails.forEach((email, index) => {
            const div = document.createElement("div");
            div.className = 'email-item';
            
            // Email ka preview text
            const previewText = email.subject || email.snippet || 'No subject';
            div.innerHTML = `
                <div style="font-weight: bold; color: #333;">${email.from || 'Unknown Sender'}</div>
                <div style="color: #666; margin: 5px 0;">${previewText.substring(0, 100)}${previewText.length > 100 ? '...' : ''}</div>
                <div style="font-size: 12px; color: #999;">${email.date || 'No date'}</div>
            `;

            // Email click karne pe
            div.onclick = async () => {
                // Remove previous selection
                document.querySelectorAll('.email-item').forEach(item => {
                    item.classList.remove('selected');
                });
                
                // Add selection to current
                div.classList.add('selected');
                
                // Show email content
                document.getElementById('emailContent').innerHTML = `
                    <div style="margin-bottom: 10px;"><strong>From:</strong> ${email.from || 'Unknown'}</div>
                    <div style="margin-bottom: 10px;"><strong>Subject:</strong> ${email.subject || 'No subject'}</div>
                    <div style="margin-bottom: 10px;"><strong>Date:</strong> ${email.date || 'No date'}</div>
                    <div style="margin-top: 15px; line-height: 1.5;">${email.body || email.snippet || 'No content available'}</div>
                `;

                // Generate summary
                try {
                    console.log('🤖 Generating summary for email...');
                    const summaryRes = await fetch("http://127.0.0.1:8000/api/summarize", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email_data: email,
                            summary_type: "short"
                        })
                    });

                    console.log('📝 Summary response status:', summaryRes.status);

                    if (!summaryRes.ok) {
                        const summaryError = await summaryRes.text();
                        console.error('❌ Summary error:', summaryError);
                        throw new Error(`Summary error ${summaryRes.status}: ${summaryError}`);
                    }

                    const result = await summaryRes.json();
                    console.log('✅ Summary generated:', result);
                    document.getElementById("summaryBox").value = result.summary || 'Summary not available';
                    
                } catch (summaryError) {
                    console.error("❌ Summary Error:", summaryError);
                    document.getElementById("summaryBox").value = "Error generating summary: " + summaryError.message;
                }
            };

            container.appendChild(div);
        });

    } catch (error) {
        console.error("❌ Load Emails Error:", error);
        
        // Better error message for user
        let errorMessage = "Error loading emails. ";
        
        if (error.message.includes('401') || error.message.includes('Auth')) {
            errorMessage += "Gmail authentication failed. Please check your credentials.json file and try again.";
        } else if (error.message.includes('404')) {
            errorMessage += "Backend API not found. Make sure backend is running correctly.";
        } else if (error.message.includes('500')) {
            errorMessage += "Server error. Please check backend logs and ensure credentials.json is valid.";
        } else {
            errorMessage += "Make sure backend is running on http://127.0.0.1:8000 and credentials.json is in backend folder.";
        }
        
        document.getElementById("emails").innerHTML = `<p style="text-align: center; color: red; padding: 20px;">${errorMessage}</p>`;
        
        // Also show in console for debugging
        console.log("🔍 Debug Info:", {
            error: error.message,
            backendUrl: "http://127.0.0.1:8000/api/emails",
            timestamp: new Date().toISOString()
        });
        
    } finally {
        // Hide loading
        document.getElementById('loading').style.display = 'none';
        document.getElementById('loadEmailsBtn').disabled = false;
    }
}

// Page load pe automatic check
window.addEventListener('load', () => {
    console.log('🚀 Email Summarizer loaded successfully!');
    console.log('👆 Click "Load Emails" to start');
    console.log('🔍 Backend URL: http://127.0.0.1:8000/api/emails');
});

// Initialize the application
const emailSummarizer = new EmailSummarizer();
