import re
import email
from email import policy
from email.parser import BytesParser
from email.message import EmailMessage
import extract_msg
from bs4 import BeautifulSoup
from typing import Dict, List, Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmailParser:
    """Parse emails from various formats (EML, MSG, plain text)"""
    
    def __init__(self):
        self.supported_formats = ['.eml', '.msg', '.txt']
    
    def parse_email(self, file_path: str, file_content: bytes = None) -> Dict:
        """Parse email file and return structured data"""
        
        if file_path.lower().endswith('.eml'):
            return self._parse_eml(file_content)
        elif file_path.lower().endswith('.msg'):
            return self._parse_msg(file_path)
        elif file_path.lower().endswith('.txt'):
            return self._parse_text(file_content.decode('utf-8', errors='ignore'))
        else:
            raise ValueError(f"Unsupported file format: {file_path}")
    
    def _parse_eml(self, file_content: bytes) -> Dict:
        """Parse EML format email"""
        try:
            msg = BytesParser(policy=policy.default).parsebytes(file_content)
            
            # Extract headers
            headers = {
                'from': msg['From'] or '',
                'to': msg['To'] or '',
                'cc': msg['Cc'] or '',
                'subject': msg['Subject'] or '',
                'date': msg['Date'] or ''
            }
            
            # Extract body
            body = self._extract_body(msg)
            
            # Extract attachments info
            attachments = self._extract_attachments(msg)
            
            return {
                'headers': headers,
                'body': body,
                'attachments': attachments,
                'format': 'EML'
            }
            
        except Exception as e:
            logger.error(f"Error parsing EML file: {str(e)}")
            raise
    
    def _parse_msg(self, file_path: str) -> Dict:
        """Parse MSG format email"""
        try:
            msg = extract_msg.Message(file_path)
            
            headers = {
                'from': msg.sender or '',
                'to': '; '.join(msg.to) if msg.to else '',
                'cc': '; '.join(msg.cc) if msg.cc else '',
                'subject': msg.subject or '',
                'date': str(msg.date) if msg.date else ''
            }
            
            body = msg.body or ''
            
            attachments = []
            for att in msg.attachments:
                attachments.append({
                    'filename': att.longFilename or att.filename,
                    'size': len(att.data) if att.data else 0
                })
            
            msg.close()
            
            return {
                'headers': headers,
                'body': body,
                'attachments': attachments,
                'format': 'MSG'
            }
            
        except Exception as e:
            logger.error(f"Error parsing MSG file: {str(e)}")
            raise
    
    def _parse_text(self, content: str) -> Dict:
        """Parse plain text email"""
        # Try to extract basic email structure from text
        lines = content.split('\n')
        
        headers = {
            'from': '',
            'to': '',
            'cc': '',
            'subject': '',
            'date': ''
        }
        
        body_lines = []
        in_headers = True
        
        for line in lines:
            line = line.strip()
            if not line:
                if in_headers:
                    in_headers = False
                continue
            
            if in_headers:
                if line.lower().startswith('from:'):
                    headers['from'] = line[5:].strip()
                elif line.lower().startswith('to:'):
                    headers['to'] = line[3:].strip()
                elif line.lower().startswith('cc:'):
                    headers['cc'] = line[3:].strip()
                elif line.lower().startswith('subject:'):
                    headers['subject'] = line[8:].strip()
                elif line.lower().startswith('date:'):
                    headers['date'] = line[5:].strip()
                else:
                    in_headers = False
                    body_lines.append(line)
            else:
                body_lines.append(line)
        
        return {
            'headers': headers,
            'body': '\n'.join(body_lines),
            'attachments': [],
            'format': 'TEXT'
        }
    
    def _extract_body(self, msg: EmailMessage) -> str:
        """Extract email body from message"""
        body = ""
        
        if msg.is_multipart():
            for part in msg.walk():
                content_type = part.get_content_type()
                if content_type == "text/plain":
                    try:
                        body += part.get_content()
                    except:
                        body += part.get_payload(decode=True).decode('utf-8', errors='ignore')
                elif content_type == "text/html":
                    try:
                        html_content = part.get_content()
                        soup = BeautifulSoup(html_content, 'html.parser')
                        body += soup.get_text()
                    except:
                        try:
                            html_content = part.get_payload(decode=True).decode('utf-8', errors='ignore')
                            soup = BeautifulSoup(html_content, 'html.parser')
                            body += soup.get_text()
                        except:
                            pass
        else:
            content_type = msg.get_content_type()
            if content_type == "text/plain":
                try:
                    body = msg.get_content()
                except:
                    body = msg.get_payload(decode=True).decode('utf-8', errors='ignore')
            elif content_type == "text/html":
                try:
                    html_content = msg.get_content()
                    soup = BeautifulSoup(html_content, 'html.parser')
                    body = soup.get_text()
                except:
                    try:
                        html_content = msg.get_payload(decode=True).decode('utf-8', errors='ignore')
                        soup = BeautifulSoup(html_content, 'html.parser')
                        body = soup.get_text()
                    except:
                        body = str(msg.get_payload(decode=True))
        
        return body.strip()
    
    def _extract_attachments(self, msg: EmailMessage) -> List[Dict]:
        """Extract attachment information"""
        attachments = []
        
        for part in msg.walk():
            if part.get_content_disposition() == 'attachment':
                filename = part.get_filename()
                if filename:
                    attachments.append({
                        'filename': filename,
                        'size': len(part.get_payload(decode=True) or b'')
                    })
        
        return attachments
    
    def get_email_text(self, email_data: Dict) -> str:
        """Combine headers and body for summarization"""
        text_parts = []
        
        headers = email_data['headers']
        if headers['subject']:
            text_parts.append(f"Subject: {headers['subject']}")
        if headers['from']:
            text_parts.append(f"From: {headers['from']}")
        if headers['to']:
            text_parts.append(f"To: {headers['to']}")
        
        if email_data['body']:
            text_parts.append(f"\nBody:\n{email_data['body']}")
        
        return '\n'.join(text_parts)
