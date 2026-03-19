# 📧 Email Summarizer - AI-Powered Gmail Integration

A modern web application that fetches emails from Gmail and generates AI-powered summaries using advanced NLP models.

## ✨ Features

### 🚀 Core Features
- **Gmail Integration**: Secure OAuth authentication with Gmail API
- **AI Summarization**: Multiple summary types (Short, Detailed, Bullet Points)
- **Real-time Processing**: Instant email fetching and summarization
- **Interactive UI**: Modern, responsive interface with smooth animations

### 🎯 Advanced Features
- **Smart Search**: Search emails by keywords and content
- **Email Filtering**: Filter by Important, Unread, or All emails
- **Batch Processing**: Summarize multiple emails at once
- **Editable Summaries**: AI-powered summary editing based on user instructions
- **Export Functionality**: Download summaries in text format

### 🛠️ Technical Features
- **RESTful API**: FastAPI backend with comprehensive endpoints
- **Modern Frontend**: Vanilla JavaScript with responsive CSS
- **Error Handling**: Robust error handling and user feedback
- **Security**: Secure OAuth flow and credential management

## 🏗️ Project Structure

```
email_summarizer/
├── backend/
│   ├── main.py              # FastAPI application and endpoints
│   ├── gmail.py             # Gmail API integration
│   └── summarizer.py        # AI summarization engine
├── frontend/
│   ├── index.html           # Main HTML interface
│   ├── style.css            # Modern CSS styling
│   └── script.js            # Frontend JavaScript logic
├── requirements.txt         # Python dependencies
└── README.md               # This file
```

## 🚀 Quick Start

### 1. Prerequisites
- Python 3.8 or higher
- Google Cloud Project with Gmail API enabled
- Gmail API credentials (credentials.json)

### 2. Setup Gmail API

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project

2. **Enable Gmail API**
   - Navigate to "APIs & Services" > "Library"
   - Search and enable "Gmail API"

3. **Create OAuth Credentials**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Web application"
   - Add authorized redirect URI: `http://localhost:8000`
   - Download the credentials file as `credentials.json`

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
cd backend
python main.py
```

The application will start on `http://localhost:8000`

## 🔧 Configuration

### Gmail API Setup

1. Place your `credentials.json` file in the backend directory
2. Run the application and click "Connect Gmail"
3. Complete the OAuth authentication flow
4. Grant permissions to access your Gmail

### AI Models

The application uses state-of-the-art transformer models:
- **Primary**: `facebook/bart-large-cnn` for high-quality summaries
- **Fallback**: `t5-small` for resource-constrained environments

## 📡 API Endpoints

### Authentication
- `POST /auth/gmail` - Authenticate with Gmail
- `POST /upload/credentials` - Upload Gmail credentials file

### Email Operations
- `GET /emails` - Get email list
- `GET /emails/important` - Get important emails
- `GET /emails/unread` - Get unread emails
- `GET /emails/{email_id}` - Get specific email details
- `GET /search` - Search emails

### Summarization
- `POST /summarize` - Summarize a single email
- `POST /summarize/batch` - Batch summarize emails
- `POST /summarize/edit` - Edit existing summary

### System
- `GET /health` - Health check endpoint

## 🎨 User Interface

### Main Features
1. **Authentication Panel**: Connect to Gmail securely
2. **Email List**: Browse and select emails
3. **Email Viewer**: Read original email content
4. **Summary Panel**: View AI-generated summaries
5. **Edit Interface**: Modify summaries with natural language instructions

### Summary Types
- **Short Summary**: 2-3 sentences, quick overview
- **Detailed Summary**: Comprehensive summary with key details
- **Bullet Points**: Structured key points for easy scanning

### Search & Filter
- **Search**: Find emails by keywords
- **Filters**: All, Important, Unread emails
- **Real-time**: Instant results as you type

## 🔒 Security

### Data Protection
- OAuth 2.0 authentication with Google
- No email data stored permanently
- Secure API communication
- Local credential storage

### Privacy
- Emails processed in real-time
- No data shared with third parties
- User-controlled data access
- Secure token management

## 🛠️ Development

### Backend Technologies
- **FastAPI**: Modern Python web framework
- **Google API Client**: Gmail API integration
- **Transformers**: Hugging Face AI models
- **PyTorch**: Deep learning framework

### Frontend Technologies
- **Vanilla JavaScript**: No framework dependencies
- **Modern CSS**: Responsive design with animations
- **Font Awesome**: Professional icons
- **HTML5**: Semantic markup

### Key Components

#### Gmail Service (`gmail.py`)
- OAuth authentication flow
- Email fetching and parsing
- Attachment handling
- Search functionality

#### Summarizer (`summarizer.py`)
- Multiple AI model support
- Different summary types
- Batch processing
- Summary editing

#### API Server (`main.py`)
- RESTful endpoints
- CORS support
- Static file serving
- Error handling

## 🚀 Deployment

### Local Development
```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Production Deployment
1. Set up environment variables
2. Configure production database (optional)
3. Use reverse proxy (Nginx)
4. Enable HTTPS
5. Set up proper logging

### Docker Deployment
```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY backend/ ./backend/
COPY frontend/ ./frontend/

EXPOSE 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## 🐛 Troubleshooting

### Common Issues

1. **Authentication Failed**
   - Check credentials.json file
   - Verify redirect URI in Google Cloud Console
   - Ensure Gmail API is enabled

2. **Model Loading Error**
   - Check internet connection
   - Verify sufficient disk space
   - Try fallback model

3. **Email Not Loading**
   - Check Gmail permissions
   - Verify API quota
   - Check network connectivity

### Debug Mode
Enable debug logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Google** - Gmail API
- **Hugging Face** - Transformer models
- **FastAPI** - Web framework
- **Font Awesome** - Icons

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Create an issue on GitHub
3. Review the API documentation

---

**Built with ❤️ using modern web technologies**
